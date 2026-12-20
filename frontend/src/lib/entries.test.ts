import { afterEach, describe, expect, it, vi } from "vitest";

import { entryFormSchema, saveEntry, todayIso } from "./entries";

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

describe("entryFormSchema messages", () => {
  const messages = (hours: string, note: string, date: string) => {
    const r = entryFormSchema.safeParse({ date, hours, note });
    return r.success
      ? {}
      : Object.fromEntries(r.error.issues.map((i) => [String(i.path[0]), i.message]));
  };

  it("words each refusal", () => {
    const m = messages("0", "x".repeat(503), "");
    expect(m).toEqual({
      date: "Enter a date.",
      hours: "Hours must be more than 0 and at most 24.",
      note: "Note can be at most 500 characters. Remove 3 characters.",
    });
    expect(messages("1", "", "2999-01-01").date).toMatch(
      /^Date can’t be in the future\. Choose today \(\d{1,2} \w{3} \d{4}\) or earlier\.$/,
    );
  });

  it("accepts today, a past day and exactly 24 hours, and refuses blank hours", () => {
    expect(messages("24", "", today)).toEqual({});
    expect(messages("1", "", "2000-01-01")).toEqual({});
    expect(messages("  ", "", today).hours).toBeDefined();
    expect(messages("24.01", "", today).hours).toBeDefined();
  });

  it("todayIso is the local date", () => {
    expect(todayIso()).toBe(today);
  });

  it("sends a non-empty note as typed", async () => {
    const spy = vi.fn<typeof fetch>(async () =>
      Response.json(
        { id: 2, date: today, hours: 1.5, note: " hi ", createdAt: "x" },
        { status: 201 },
      ),
    );
    vi.stubGlobal("fetch", spy);
    await saveEntry({ date: today, hours: "1.5", note: " hi " });
    const init = spy.mock.calls[0]?.[1];
    expect(init?.method).toBe("POST");
    expect(new Headers(init?.headers).get("Content-Type")).toBe("application/json");
    expect(JSON.parse(bodyOf(init))).toEqual({ date: today, hours: 1.5, note: " hi " });
    vi.unstubAllGlobals();
  });

  it("names the status in the error message", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(async () => new Response("{}", { status: 503 })),
    );
    await expect(saveEntry({ date: today, hours: "1", note: "" })).rejects.toThrow(
      "The entry could not be saved (HTTP 503).",
    );
    vi.unstubAllGlobals();
  });
});
