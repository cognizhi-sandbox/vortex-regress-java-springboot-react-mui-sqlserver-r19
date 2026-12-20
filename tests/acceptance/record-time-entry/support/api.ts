import { readFileSync, statSync } from "node:fs";
import type { APIRequestContext, APIResponse } from "@playwright/test";
import { bearer, type Person } from "./idp";

export type Json = Record<string, unknown>;

export const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const today = () => iso(new Date());
export const daysFromToday = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return iso(d);
};

export const save = (
  request: APIRequestContext,
  who: Person,
  entry: { date?: string; hours?: number; note?: string },
): Promise<APIResponse> => saveAndRecord(request, who, entry);

/** What each user's accepted POST /api/entries calls answered, for when no list route exists. */
const saved = new Map<string, Json[]>();

async function saveAndRecord(
  request: APIRequestContext,
  who: Person,
  entry: { date?: string; hours?: number; note?: string },
): Promise<APIResponse> {
  const data = { date: entry.date ?? today(), hours: entry.hours ?? 1, note: entry.note ?? "" };
  const res = await request.post("/api/entries", { headers: bearer(who), data });
  if (res.status() < 300) {
    const body: unknown = await res.json().catch(() => ({}));
    const echoed = body && typeof body === "object" && !Array.isArray(body) ? (body as Json) : {};
    const list = saved.get(who.sub) ?? [];
    list.push({ ...data, ...echoed });
    saved.set(who.sub, list);
  }
  return res;
}

export function listOf(body: unknown): Json[] {
  if (Array.isArray(body)) return body as Json[];
  if (body && typeof body === "object") {
    for (const v of Object.values(body)) if (Array.isArray(v)) return v as Json[];
  }
  return [];
}

/**
 * The signed-in user's own entries. Record time entry builds only POST /api/entries; the list
 * route belongs to Review entries. While GET /api/entries answers 404 or 405, the entries are the
 * ones this user's accepted POSTs answered with (what the save endpoint returned for each); once
 * the list route exists it is read instead.
 */
export async function entriesOf(request: APIRequestContext, who: Person): Promise<Json[]> {
  const res = await request.get("/api/entries", { headers: bearer(who) });
  if (res.status() === 404 || res.status() === 405) return [...(saved.get(who.sub) ?? [])];
  if (!res.ok()) throw new Error(`GET /api/entries answered ${res.status()}`);
  return listOf(await res.json());
}

export const dateOf = (e: Json) => String(e.entryDate ?? e.date ?? e.day ?? "").slice(0, 10);

/** The value of the saved-entries counter in /actuator/prometheus (the entry-related *_total series). */
export async function savedCounter(request: APIRequestContext): Promise<number> {
  const text = await (await request.get("/actuator/prometheus")).text();
  const lines = text
    .split("\n")
    .filter((l) => /^\w*entr\w*_total(\{[^}]*\})?\s/i.test(l) && !/^(http|jvm|tomcat)/.test(l));
  const pick = lines.find((l) => /saved|created|recorded/i.test(l)) ?? lines[0];
  if (!pick) throw new Error("no saved-entries counter in /actuator/prometheus");
  return Number(pick.trim().split(/\s+/).pop());
}

/** Log lines the backend wrote after `offset` (a file size taken earlier). */
export const logSize = () => statSync(process.env.ACCEPTANCE_BACKEND_LOG as string).size;
export const logSince = (offset: number): string[] =>
  readFileSync(process.env.ACCEPTANCE_BACKEND_LOG as string)
    .subarray(offset)
    .toString()
    .split("\n");
