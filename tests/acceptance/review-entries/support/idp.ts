import { createSign, generateKeyPairSync, randomUUID } from "node:crypto";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";

// A stand-in OpenID Connect provider on loopback (port 9181, issuer http://localhost:9181): its
// discovery document, its key set, and, for a browser spec, /authorize and /token. It signs its own
// RS256 tokens with the audience `acceptance` and the roles in the `roles` claim.
export const ISSUER = "http://localhost:9181";
export const AUDIENCE = "acceptance";

export type Role = "Admin" | "Reader";
export interface Person {
  sub: string;
  role: Role;
  country?: string;
}

const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const KID = "acceptance-key";

const b64 = (v: string | Buffer) => Buffer.from(v).toString("base64url");

export function tokenFor(p: Person, extra: Record<string, unknown> = {}): string {
  const now = Math.floor(Date.now() / 1000);
  const header = b64(JSON.stringify({ alg: "RS256", typ: "JWT", kid: KID }));
  const claims: Record<string, unknown> = {
    iss: ISSUER,
    aud: AUDIENCE,
    sub: p.sub,
    name: p.sub,
    roles: [p.role],
    iat: now,
    exp: now + 3600,
    ...extra,
  };
  if (p.country) claims.country = p.country;
  const body = b64(JSON.stringify(claims));
  const sig = createSign("RSA-SHA256").update(`${header}.${body}`).sign(privateKey);
  return `${header}.${body}.${b64(sig)}`;
}

export function person(role: Role, country?: string): Person {
  return { sub: `acc-${role.toLowerCase()}-${randomUUID()}`, role, country };
}

export const bearer = (p: Person) => ({ Authorization: `Bearer ${tokenFor(p)}` });

function send(res: ServerResponse, status: number, body: unknown, headers: Record<string, string> = {}) {
  res.writeHead(status, {
    "content-type": "application/json",
    "access-control-allow-origin": "*",
    "access-control-allow-headers": "*",
    ...headers,
  });
  res.end(typeof body === "string" ? body : JSON.stringify(body));
}

async function readBody(req: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const c of req) chunks.push(c as Buffer);
  return Buffer.concat(chunks).toString();
}

export interface Idp {
  /** The person the next browser sign-in signs in as. */
  signInAs: (p: Person) => void;
  stop: () => Promise<void>;
}

export async function startIdp(): Promise<Idp> {
  let current: Person = person("Reader");
  const codes = new Map<string, { p: Person; nonce: string | null }>();
  const server: Server = createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", ISSUER);
    if (req.method === "OPTIONS") return send(res, 204, "");
    if (url.pathname === "/.well-known/openid-configuration") {
      return send(res, 200, {
        issuer: ISSUER,
        authorization_endpoint: `${ISSUER}/authorize`,
        token_endpoint: `${ISSUER}/token`,
        jwks_uri: `${ISSUER}/keys`,
        end_session_endpoint: `${ISSUER}/logout`,
        response_types_supported: ["code"],
        subject_types_supported: ["public"],
        id_token_signing_alg_values_supported: ["RS256"],
        code_challenge_methods_supported: ["S256"],
      });
    }
    if (url.pathname === "/keys") {
      const jwk = publicKey.export({ format: "jwk" });
      return send(res, 200, { keys: [{ ...jwk, kid: KID, use: "sig", alg: "RS256" }] });
    }
    if (url.pathname === "/authorize") {
      const code = randomUUID();
      codes.set(code, { p: current, nonce: url.searchParams.get("nonce") });
      const back = new URL(url.searchParams.get("redirect_uri") ?? "/");
      back.searchParams.set("code", code);
      back.searchParams.set("state", url.searchParams.get("state") ?? "");
      res.writeHead(302, { location: back.toString() });
      return res.end();
    }
    if (url.pathname === "/token") {
      const form = new URLSearchParams(await readBody(req));
      const entry = codes.get(form.get("code") ?? "");
      if (!entry) return send(res, 400, { error: "invalid_grant" });
      const access = tokenFor(entry.p);
      const id = tokenFor(entry.p, { aud: AUDIENCE, nonce: entry.nonce ?? undefined });
      return send(res, 200, {
        access_token: access,
        id_token: id,
        token_type: "Bearer",
        expires_in: 3600,
        scope: "openid profile",
      });
    }
    send(res, 404, { error: "not_found" });
  });
  await new Promise<void>((ok, fail) => {
    server.once("error", fail);
    server.listen(9181, "127.0.0.1", ok);
  });
  return {
    signInAs: (p) => {
      current = p;
    },
    stop: () => new Promise<void>((ok) => server.close(() => ok())),
  };
}
