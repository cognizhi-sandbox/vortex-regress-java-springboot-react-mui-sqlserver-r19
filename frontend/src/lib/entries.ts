import { z } from "zod";

export const entryFormSchema = z.object({
  date: z.string(),
  hours: z.string(),
  note: z.string(),
});
export type EntryForm = z.infer<typeof entryFormSchema>;

export function saveEntry(_values: EntryForm): Promise<unknown> {
  throw new Error("VortexNotImplemented");
}
