import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import {
  dateOf,
  daysFromToday,
  entriesOf,
  logSince,
  logSize,
  save,
  savedCounter,
  today,
  type Json,
} from "../support/api";
import { bearer, person, startIdp, type Idp } from "../support/idp";
import { startNotification, type NotificationStub } from "../support/notification";

let idp: Idp;
let notification: NotificationStub;
test.beforeAll(async () => {
  idp = await startIdp();
  notification = await startNotification();
});
test.afterAll(async () => {
  await notification.stop();
  await idp.stop();
});
test.beforeEach(() => {
  notification.mode = "ok";
  notification.requests.length = 0;
});

const tag = (p: string) => `${p}-${Math.random().toString(36).slice(2, 10)}`;
const noteOf = (e: Json) => String(e.note ?? "");
const isProblem = async (res: import("@playwright/test").APIResponse) => {
  expect(res.status()).toBe(400);
  expect(res.headers()["content-type"]).toContain("application/problem+json");
  const body = await res.json();
  expect(typeof body.status === "number" || typeof body.title === "string").toBe(true);
};

// These cases need no read-back through GET /api/entries. They run first, so a failing
// read-back case cannot restart the worker (and rotate the stand-in IdP key the application
// cached) before they run.
// case: CGNZ96-C-0027@v1
test("[CGNZ96-C-0027] a save answers within one second", async ({ request }) => {
  const user = person("Reader");
  const started = Date.now();
  const res = await save(request, user, { note: tag("c27") });
  const took = Date.now() - started;
  expect(res.status()).toBeLessThan(300);
  expect(took).toBeLessThan(1000);
});

// case: CGNZ96-C-0028@v1
test("[CGNZ96-C-0028] the saved-entries counter goes from N to N+1", async ({ request }) => {
  const user = person("Reader");
  const before = await savedCounter(request);
  expect((await save(request, user, { note: tag("c28") })).status()).toBeLessThan(300);
  expect(await savedCounter(request)).toBe(before + 1);
});

// case: CGNZ96-C-0029@v1
test("[CGNZ96-C-0029] exactly one log line records a save", async ({ request }) => {
  const user = person("Reader");
  const note = tag("c29");
  const offset = logSize();
  expect((await save(request, user, { note })).status()).toBeLessThan(300);
  const saveLines = () =>
    logSince(offset).filter(
      (l) => /entr(y|ies)/i.test(l) && /(saved|stored|created|recorded)/i.test(l) && !/notif/i.test(l),
    );
  await expect.poll(() => saveLines().length).toBeGreaterThanOrEqual(1);
  expect(saveLines()).toHaveLength(1);
});

// case: CGNZ96-C-0030@v1
test("[CGNZ96-C-0030] health reports UP", async ({ request }) => {
  const res = await request.get("/actuator/health");
  expect(res.status()).toBe(200);
  expect((await res.json()).status).toBe("UP");
});

// A row written straight into the database, outside the application: a small Java program (run
// with the JDBC driver from the Maven repository) finds this application's time_entry table in
// the throwaway database named by DATABASE_URL, fills each required column and reads the note back.
const DIRECT_INSERT = `
import java.sql.*;
import java.util.*;
public class DirectInsert {
  public static void main(String[] a) throws Exception {
    String tag = a[0];
    try (Connection c = DriverManager.getConnection(System.getenv("DATABASE_URL"),
        System.getenv("DATABASE_USER"), System.getenv("DATABASE_PASSWORD"))) {
      String schema;
      try (Statement s = c.createStatement(); ResultSet r = s.executeQuery(
          "SELECT TOP 1 s.name FROM sys.tables t JOIN sys.schemas s ON s.schema_id = t.schema_id "
          + "WHERE t.name = 'time_entry' ORDER BY t.create_date DESC")) {
        if (!r.next()) throw new IllegalStateException("no time_entry table");
        schema = r.getString(1);
      }
      List<String> names = new ArrayList<>(); List<String> values = new ArrayList<>();
      try (PreparedStatement p = c.prepareStatement("SELECT c.name, ty.name, c.is_nullable, c.is_identity, c.is_computed "
          + "FROM sys.columns c JOIN sys.types ty ON ty.user_type_id = c.user_type_id "
          + "WHERE c.object_id = OBJECT_ID(?)")) {
        p.setString(1, "[" + schema + "].[time_entry]");
        try (ResultSet r = p.executeQuery()) {
          while (r.next()) {
            String n = r.getString(1), ty = r.getString(2);
            boolean nullable = r.getBoolean(3);
            if (r.getBoolean(4) || r.getBoolean(5) || ty.equals("timestamp")) continue;
            String v;
            if (n.toLowerCase().contains("note")) v = "'  " + tag + "   b  '";
            else if (nullable) continue;
            else if (ty.equals("date")) v = "CAST(GETDATE() AS date)";
            else if (ty.startsWith("datetime")) v = "SYSUTCDATETIME()";
            else if (ty.equals("uniqueidentifier")) v = "NEWID()";
            else if (ty.matches("decimal|numeric|float|real|int|bigint|smallint|tinyint")) v = "1";
            else v = "'direct-insert'";
            names.add("[" + n + "]"); values.add(v);
          }
        }
      }
      try (Statement s = c.createStatement()) {
        s.executeUpdate("INSERT INTO [" + schema + "].[time_entry] (" + String.join(",", names)
            + ") VALUES (" + String.join(",", values) + ")");
      }
      try (Statement s = c.createStatement(); ResultSet r = s.executeQuery(
          "SELECT note FROM [" + schema + "].[time_entry] WHERE note LIKE '%" + tag + "%'")) {
        r.next();
        System.out.println("NOTE=[" + r.getString(1) + "]");
      }
    }
  }
}`;

// The JDBC driver's jar: from the Maven repository the runner names (M2_REPO, maven.repo.local in
// MAVEN_OPTS) or the default one; failing that, from the backend's own resolved classpath, which
// Maven answers wherever it keeps its repository.
const JDBC_JAR = "com/microsoft/sqlserver/mssql-jdbc/13.6.2.jre11/mssql-jdbc-13.6.2.jre11.jar";
function jdbcJar(workDir: string): string {
  const local = /-Dmaven\.repo\.local=(\S+)/.exec(process.env.MAVEN_OPTS ?? "")?.[1];
  for (const repo of [process.env.M2_REPO, local, join(homedir(), ".m2/repository")]) {
    if (repo && existsSync(join(repo, JDBC_JAR))) return join(repo, JDBC_JAR);
  }
  const file = join(workDir, "classpath.txt");
  execFileSync("./mvnw", ["-B", "-q", "dependency:build-classpath", `-Dmdep.outputFile=${file}`], {
    cwd: join(process.cwd(), "backend"),
    stdio: "ignore",
  });
  const found = readFileSync(file, "utf8")
    .split(":")
    .find((p) => p.includes("mssql-jdbc"));
  if (!found) throw new Error("the SQL Server JDBC driver is not on the backend's classpath");
  return found;
}

// case: CGNZ96-C-0044@v1
test("[CGNZ96-C-0044] a row inserted directly in the database has its note tidied", async () => {
  const t = tag("c44");
  const dir = mkdtempSync(join(tmpdir(), "direct-insert-"));
  const src = join(dir, "DirectInsert.java");
  writeFileSync(src, DIRECT_INSERT);
  const out = execFileSync("java", ["-cp", jdbcJar(dir), src, t], { encoding: "utf8" });
  expect(out).toContain(`NOTE=[${t} b]`);
});

// case: CGNZ96-C-0045@v1
test("[CGNZ96-C-0045] one POST /v1/notifications request is made when an entry is saved", async ({
  request,
}) => {
  const user = person("Reader");
  expect((await save(request, user, { note: tag("c45") })).status()).toBeLessThan(300);
  await expect.poll(() => notification.requests.length).toBeGreaterThanOrEqual(1);
  expect(notification.requests).toEqual(["POST /v1/notifications"]);
});

// case: CGNZ96-C-0025@v1
test("[CGNZ96-C-0025] a saved entry holds user, date, hours, note and created time", async ({
  request,
}) => {
  const user = person("Reader");
  const note = tag("c25");
  const res = await save(request, user, { date: "2026-12-01", hours: 3.5, note });
  expect(res.status()).toBeLessThan(300);
  const stored = (await entriesOf(request, user)).find((e) => noteOf(e) === note);
  expect(stored).toBeDefined();
  expect(dateOf(stored as Json)).toBe("2026-12-01");
  expect(Number((stored as Json).hours)).toBe(3.5);
  const json = JSON.stringify(stored);
  expect(json).toContain(user.sub);
  const created = Object.entries(stored as Json).find(([k]) => /creat/i.test(k));
  expect(created, "a created-time field").toBeDefined();
  expect(Number.isNaN(Date.parse(String(created?.[1])))).toBe(false);
});

// case: CGNZ96-C-0026@v1
test("[CGNZ96-C-0026] no endpoint deletes an entry", async ({ request }) => {
  const user = person("Admin");
  const note = tag("c26");
  expect((await save(request, user, { note })).status()).toBeLessThan(300);
  // The frontend proxy forwards only /api and /actuator, so the contract is read from the backend itself.
  const docs = await (await request.get("http://127.0.0.1:8181/v3/api-docs")).json();
  const methods: string[] = [];
  for (const [path, item] of Object.entries<Json>(docs.paths ?? {})) {
    for (const m of Object.keys(item)) methods.push(`${m.toLowerCase()} ${path}`);
  }
  expect(methods.some((m) => m.startsWith("post ") && m.includes("/entries"))).toBe(true);
  expect(methods.filter((m) => m.startsWith("delete "))).toEqual([]);
  for (const url of ["/api/entries", "/api/entries/1"]) {
    const res = await request.delete(url, { headers: bearer(user) });
    expect([404, 405]).toContain(res.status());
  }
  expect((await entriesOf(request, user)).some((e) => noteOf(e) === note)).toBe(true);
});

// case: CGNZ96-C-0031@v1
test("[CGNZ96-C-0031] the server rejects hours 0 and 24.5 and stores nothing", async ({
  request,
}) => {
  const user = person("Reader");
  const before = (await entriesOf(request, user)).length;
  for (const hours of [0, 24.5]) await isProblem(await save(request, user, { hours }));
  expect((await entriesOf(request, user)).length).toBe(before);
});

// case: CGNZ96-C-0032@v1
test("[CGNZ96-C-0032] the server rejects a date of tomorrow and stores nothing", async ({
  request,
}) => {
  const user = person("Reader");
  await isProblem(await save(request, user, { date: daysFromToday(1) }));
  expect(await entriesOf(request, user)).toHaveLength(0);
});

// case: CGNZ96-C-0033@v1
test("[CGNZ96-C-0033] the server accepts 24 hours dated today", async ({ request }) => {
  const user = person("Reader");
  const note = tag("c33");
  expect((await save(request, user, { date: today(), hours: 24, note })).status()).toBeLessThan(300);
  expect((await entriesOf(request, user)).some((e) => noteOf(e) === note)).toBe(true);
});

// case: CGNZ96-C-0034@v1
test("[CGNZ96-C-0034] two 24-hour entries on one date are both stored", async ({ request }) => {
  const user = person("Reader");
  for (const n of ["a", "b"]) {
    const res = await save(request, user, { date: "2026-12-02", hours: 24, note: `c34-${n}` });
    expect(res.status()).toBeLessThan(300);
  }
  const same = (await entriesOf(request, user)).filter((e) => dateOf(e) === "2026-12-02");
  expect(same.map(noteOf).sort()).toEqual(["c34-a", "c34-b"]);
});

// case: CGNZ96-C-0037@v1
test("[CGNZ96-C-0037] the save endpoint answers 401 without sign-in and stores nothing", async ({
  request,
}) => {
  const res = await request.post("/api/entries", {
    data: { date: today(), hours: 1, note: "c37" },
  });
  expect(res.status()).toBe(401);
  for (const role of ["Reader", "Admin"] as const) {
    const who = person(role);
    expect(await entriesOf(request, who)).toHaveLength(0);
  }
  // A signed-in call is not refused: the 401 is about the missing token.
  expect((await save(request, person("Reader"), { note: "c37-ok" })).status()).toBeLessThan(300);
});

// case: CGNZ96-C-0040@v1
test("[CGNZ96-C-0040] an empty note is accepted", async ({ request }) => {
  const user = person("Reader");
  const res = await save(request, user, { note: "", date: "2026-12-03" });
  expect(res.status()).toBeLessThan(300);
  expect((await entriesOf(request, user)).filter((e) => dateOf(e) === "2026-12-03")).toHaveLength(1);
});

// case: CGNZ96-C-0041@v1
test("[CGNZ96-C-0041] a 501-character note is rejected and nothing is stored", async ({ request }) => {
  const user = person("Reader");
  await isProblem(await save(request, user, { note: "x".repeat(501) }));
  expect(await entriesOf(request, user)).toHaveLength(0);
});

// case: CGNZ96-C-0042@v1
test("[CGNZ96-C-0042] a 500-character note is accepted", async ({ request }) => {
  const user = person("Reader");
  const note = "y".repeat(500);
  expect((await save(request, user, { note })).status()).toBeLessThan(300);
  expect((await entriesOf(request, user)).some((e) => noteOf(e) === note)).toBe(true);
});

// case: CGNZ96-C-0043@v1
test("[CGNZ96-C-0043] spaces in a note are tidied on save", async ({ request }) => {
  const user = person("Reader");
  const t = tag("c43");
  expect((await save(request, user, { note: `  ${t}   b  ` })).status()).toBeLessThan(300);
  const notes = (await entriesOf(request, user)).map(noteOf);
  expect(notes).toContain(`${t} b`);
  expect(notes).not.toContain(`  ${t}   b  `);
});

// case: CGNZ96-C-0046@v1
test("[CGNZ96-C-0046] the entry is saved, the failure logged and the response a success when Notification fails", async ({
  request,
}) => {
  test.setTimeout(120_000);
  const user = person("Reader");
  for (const mode of ["500", "hang"] as const) {
    notification.mode = mode;
    const note = tag(`c46-${mode}`);
    const offset = logSize();
    const res = await save(request, user, { note });
    expect(res.status(), mode).toBeLessThan(300);
    expect(notification.requests.length, mode).toBeGreaterThan(0);
    expect((await entriesOf(request, user)).some((e) => noteOf(e) === note), mode).toBe(true);
    await expect
      .poll(
        () =>
          logSince(offset).some(
            (l) => /notif/i.test(l) && /(fail|error|warn|timed? ?out|500)/i.test(l),
          ),
        { message: mode },
      )
      .toBe(true);
  }
});
