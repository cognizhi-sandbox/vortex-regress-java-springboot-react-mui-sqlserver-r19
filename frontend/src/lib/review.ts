import { z } from "zod";

import { ApiError, apiFetch, retryUnlessRefused } from "./api";

/** One row of GET /api/entries. */
export const entryRowSchema = z.object({
  id: z.number(),
  userId: z.string(),
  entryDate: z.string(),
  hours: z.number(),
  note: z.string().nullable(),
  createdAt: z.string(),
  locked: z.boolean(),
});
export type EntryRow = z.infer<typeof entryRowSchema>;

export const entriesPageSchema = z.object({
  content: z.array(entryRowSchema),
  totalElements: z.number(),
  page: z.number(),
  size: z.number(),
});
export type EntriesPage = z.infer<typeof entriesPageSchema> & {
  /** True when the server answered a bare list instead of a page. */
  fromList?: boolean;
};

/** A bare list of entries (rows may omit the fields a page's rows carry). */
const looseRowSchema = z.object({
  id: z.number(),
  userId: z.string().optional(),
  entryDate: z.string().optional(),
  date: z.string().optional(),
  hours: z.number(),
  note: z.string().nullable().optional(),
  createdAt: z.string().optional(),
  locked: z.boolean().optional(),
});

function parseEntries(body: unknown): EntriesPage {
  if (Array.isArray(body)) {
    const content = z
      .array(looseRowSchema)
      .parse(body)
      .map((r) => ({
        id: r.id,
        userId: r.userId ?? "",
        entryDate: r.entryDate ?? r.date ?? "",
        hours: r.hours,
        note: r.note ?? null,
        createdAt: r.createdAt ?? "",
        locked: r.locked ?? false,
      }));
    return {
      content,
      totalElements: content.length,
      page: 0,
      size: content.length,
      fromList: true,
    };
  }
  return entriesPageSchema.parse(body);
}

/** GET /api/entries/daily-totals: the chart's bars and the holidays inside the range. */
export const dailyTotalsSchema = z.object({
  content: z.array(
    z.object({ date: z.string(), userId: z.string().nullable(), totalHours: z.number() }),
  ),
  totalElements: z.number(),
  page: z.number(),
  size: z.number(),
  holidays: z.array(z.object({ date: z.string(), name: z.string() })),
  holidaysAvailable: z.boolean(),
});
export type DailyTotals = z.infer<typeof dailyTotalsSchema>;

export interface EntriesQuery {
  page: number;
  size: number;
  /** "entryDate", "hours" or "createdAt", the server's allowlist. */
  sortField: string;
  sortDir: "asc" | "desc";
  everyone: boolean;
}

/** The server's refusal as an error naming the status. */
async function checked(res: Response, what: string): Promise<Response> {
  if (!res.ok) throw new ApiError(`${what} (HTTP ${String(res.status)}).`, res.status);
  return res;
}

/** One page of the entries list: the signed-in user's, or everyone's for an Admin. */
export async function fetchEntries(query: EntriesQuery): Promise<EntriesPage> {
  const params = new URLSearchParams({
    page: String(query.page),
    size: String(query.size),
    sort: `${query.sortField},${query.sortDir}`,
  });
  if (query.everyone) params.set("scope", "everyone");
  const res = await checked(
    await apiFetch(`entries?${params.toString()}`),
    "Entries could not be read",
  );
  return parseEntries(await res.json());
}

/** The chart's totals for the range, from the database view, with the holidays inside it. */
export async function fetchDailyTotals(
  from: string,
  to: string,
  everyone: boolean,
): Promise<DailyTotals> {
  const params = new URLSearchParams({ from, to });
  if (everyone) params.set("scope", "everyone");
  const res = await checked(
    await apiFetch(`entries/daily-totals?${params.toString()}`),
    "Daily totals could not be read",
  );
  return dailyTotalsSchema.parse(await res.json());
}

/** Locks the week that starts on `monday` (an Admin only; a lock cannot be undone). */
export async function lockWeek(monday: string): Promise<void> {
  await checked(
    await apiFetch(`weeks/${monday}/lock`, { method: "POST" }),
    "The week could not be locked",
  );
}

function parts(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y ?? 0, (m ?? 1) - 1, d ?? 1));
}

function isoOf(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** `iso` plus `days` days, as an ISO date. */
export function addDays(day: string, days: number): string {
  const d = parts(day);
  d.setUTCDate(d.getUTCDate() + days);
  return isoOf(d);
}

/** The ISO date of the Monday of the week holding `day`. */
export function mondayOf(day: string): string {
  const weekday = parts(day).getUTCDay();
  return addDays(day, -((weekday + 6) % 7));
}

/**
 * TanStack Query's retry rule for the review page: a 401 is tried twice more, because the first
 * calls after a sign-in can reach the API before it has the identity provider's keys, and a
 * second try then succeeds; a 403 and other errors follow the app's usual rule.
 */
export function retryAfterSignIn(failures: number, error: unknown): boolean {
  if (error instanceof ApiError && error.status === 401) return failures < 2;
  return retryUnlessRefused(failures, error);
}

/** The entries list is tried again only after a 401; any other failure shows the error frame. */
export function retryOnlyAfter401(failures: number, error: unknown): boolean {
  return error instanceof ApiError && error.status === 401 && failures < 2;
}

/** "2026-12-18" as `Fri 18 Dec 2026` (or without the weekday and year when `short`). */
export function formatDay(day: string, short = false): string {
  const [y, m, d] = day.split("-").map(Number);
  const text = new Date(y ?? 0, (m ?? 1) - 1, d ?? 1)
    .toLocaleDateString(
      "en-GB",
      short
        ? { day: "numeric", month: "short" }
        : { weekday: "short", day: "numeric", month: "short", year: "numeric" },
    )
    .replace(",", "");
  return text;
}
