import { z } from "zod";

import { apiFetch, ApiError } from "./api";

export function todayIso(): string {
  const d = new Date();
  return `${String(d.getFullYear())}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** The form's rules, the same as the server's: hours over 0 and up to 24, no future date, note up to 500. */
export const entryFormSchema = z.object({
  date: z
    .string()
    .min(1, "Enter a date.")
    .refine((v) => v <= todayIso(), {
      error: () =>
        `Date can’t be in the future. Choose today (${new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}) or earlier.`,
    }),
  hours: z
    .string()
    .refine(
      (v) => v.trim() !== "" && Number(v) > 0 && Number(v) <= 24,
      "Hours must be more than 0 and at most 24.",
    ),
  note: z.string().superRefine((v, ctx) => {
    if (v.length > 500) {
      ctx.addIssue({
        code: "custom",
        message: `Note can be at most 500 characters. Remove ${String(v.length - 500)} characters.`,
      });
    }
  }),
});
export type EntryForm = z.infer<typeof entryFormSchema>;

/** A stored entry as POST /api/entries answers it. */
export const entrySchema = z.object({
  id: z.number(),
  date: z.string(),
  hours: z.number(),
  note: z.string().nullable(),
  createdAt: z.string(),
});
export type Entry = z.infer<typeof entrySchema>;

/** Saves an entry for the signed-in user. */
export async function saveEntry(values: EntryForm): Promise<Entry> {
  const res = await apiFetch("entries", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      date: values.date,
      hours: Number(values.hours),
      note: values.note.trim() === "" ? null : values.note,
    }),
  });
  if (!res.ok) {
    throw new ApiError(`The entry could not be saved (HTTP ${String(res.status)}).`, res.status);
  }
  return entrySchema.parse(await res.json());
}
