import { z } from "zod";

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
export type EntriesPage = z.infer<typeof entriesPageSchema>;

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

export async function fetchEntries(query: EntriesQuery): Promise<EntriesPage> {
  void query;
  throw new Error("VortexNotImplemented");
}

export async function fetchDailyTotals(
  from: string,
  to: string,
  everyone: boolean,
): Promise<DailyTotals> {
  void from;
  void to;
  void everyone;
  throw new Error("VortexNotImplemented");
}

export async function lockWeek(monday: string): Promise<void> {
  void monday;
  throw new Error("VortexNotImplemented");
}

/** The ISO date of the Monday of the week holding `iso`. */
export function mondayOf(iso: string): string {
  void iso;
  throw new Error("VortexNotImplemented");
}

/** `iso` plus `days` days, as an ISO date. */
export function addDays(iso: string, days: number): string {
  void iso;
  void days;
  throw new Error("VortexNotImplemented");
}
