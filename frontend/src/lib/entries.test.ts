import { describe, expect, it } from "vitest";

import { entryFormSchema } from "./entries";

describe("entryFormSchema", () => {
  it("accepts a form", () => {
    expect(entryFormSchema.safeParse({ date: "2026-01-01", hours: "1", note: "" }).success).toBe(
      true,
    );
  });
});
