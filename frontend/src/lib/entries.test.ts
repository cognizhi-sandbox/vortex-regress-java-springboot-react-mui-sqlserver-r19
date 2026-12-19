import { afterEach, describe, expect, it, vi } from "vitest";

import { entryFormSchema, saveEntry } from "./entries";

const today = (() => {
  const d = new Date();
  return `${String(d.getFullYear())}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
})();

function bodyOf(init: RequestInit | undefined): string {
  return typeof init?.body === "string" ? init.body : "";
}

function parse(hours: string, note = "", date = today) {
  return entryFormSchema.safeParse({ date, hours, note });
}

describe("entryFormSchema", () => {
  it("accepts the boundaries", () => {
    expect(parse("24", "x".repeat(500)).success).toBe(true);
    expect(parse("0.25").success).toBe(true);
  });

  it("rejects hours outside 0 to 24", () => {
    for (const h of ["0", "24.5", "-1", "", "abc"]) expect(parse(h).success).toBe(false);
  });

  it("rejects a future date and an empty one", () => {
    expect(parse("1", "", "2999-01-01").success).toBe(false);
    expect(parse("1", "", "").success).toBe(false);
  });

  it("rejects a note over 500 characters", () => {
    expect(parse("1", "x".repeat(501)).success).toBe(false);
  });
});

describe("saveEntry", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("sends an empty note as null and parses the answer", async () => {
    const spy = vi.fn<typeof fetch>(async () =>
      Response.json(
        { id: 1, date: today, hours: 1, note: null, createdAt: "2026-01-01T00:00:00Z" },
        { status: 201 },
      ),
    );
    vi.stubGlobal("fetch", spy);
    const entry = await saveEntry({ date: today, hours: "1", note: "  " });
    expect(entry.id).toBe(1);
    expect(JSON.parse(bodyOf(spy.mock.calls[0]?.[1]))).toEqual({
      date: today,
      hours: 1,
      note: null,
    });
  });

  it("throws an ApiError naming the status when refused", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(async () => new Response("{}", { status: 400 })),
    );
    await expect(saveEntry({ date: today, hours: "1", note: "" })).rejects.toMatchObject({
      status: 400,
    });
  });
});
