import type { APIRequestContext, APIResponse } from "@playwright/test";
import { bearer, type Person } from "./idp";

// The shapes of the review endpoints are read tolerantly: a list is a bare array or the first array
// the body holds (content, items, entries); an entry's date is `entryDate`, `date` or `day`.
export type Json = Record<string, unknown>;

export function listOf(body: unknown): Json[] {
  if (Array.isArray(body)) return body as Json[];
  if (body && typeof body === "object") {
    for (const v of Object.values(body)) if (Array.isArray(v)) return v as Json[];
  }
  return [];
}

/** Every object anywhere in a JSON value. */
export function objects(body: unknown): Json[] {
  const out: Json[] = [];
  const walk = (v: unknown) => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") {
      out.push(v as Json);
      Object.values(v).forEach(walk);
    }
  };
  walk(body);
  return out;
}

export const dateOf = (e: Json) => String(e.entryDate ?? e.date ?? e.day ?? "").slice(0, 10);

export async function saveEntry(
  request: APIRequestContext,
  who: Person,
  entry: { date: string; hours: number; note: string },
): Promise<APIResponse> {
  return request.post("/api/entries", {
    headers: bearer(who),
    data: { date: entry.date, entryDate: entry.date, hours: entry.hours, note: entry.note },
  });
}

export async function listEntries(
  request: APIRequestContext,
  who: Person,
  query = "",
): Promise<APIResponse> {
  return request.get(`/api/entries${query ? `?${query}` : ""}`, { headers: bearer(who) });
}

export const lockWeek = (request: APIRequestContext, who: Person, monday: string) =>
  request.post(`/api/weeks/${monday}/lock`, { headers: bearer(who) });

export const dailyTotals = (request: APIRequestContext, who: Person, query = "") =>
  request.get(`/api/entries/daily-totals${query ? `?${query}` : ""}`, { headers: bearer(who) });

/** The total hours a daily-totals body shows for a date: an object naming the date with a number. */
export function totalFor(body: unknown, date: string): number[] {
  return objects(body)
    .filter((o) => Object.values(o).some((v) => typeof v === "string" && v.startsWith(date)))
    .flatMap((o) => Object.values(o).filter((v): v is number => typeof v === "number"));
}
