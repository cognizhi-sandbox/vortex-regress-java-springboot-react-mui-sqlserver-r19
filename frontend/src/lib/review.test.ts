import { afterEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "./api";
import {
  addDays,
  dailyTotalsSchema,
  entriesPageSchema,
  fetchDailyTotals,
  fetchEntries,
  lockWeek,
  mondayOf,
  retryOnlyAfter401,
} from "./review";

function stub(body: unknown, status = 200) {
  const spy = vi.fn<typeof fetch>(() =>
    Promise.resolve(new Response(JSON.stringify(body), { status })),
  );
  vi.stubGlobal("fetch", spy);
  return spy;
}

function firstUrl(spy: ReturnType<typeof stub>): string {
  const arg = spy.mock.calls[0]?.[0];
  return typeof arg === "string" ? arg : "";
}

function urlOf(spy: ReturnType<typeof stub>): URL {
  return new URL(firstUrl(spy), "http://x");
}

describe("review api", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("asks for a page sorted by the chosen field", async () => {
    const spy = stub({ content: [], totalElements: 0, page: 0, size: 20 });
    await fetchEntries({ page: 1, size: 20, sortField: "hours", sortDir: "asc", everyone: false });
    const url = urlOf(spy);
    expect(url.pathname).toMatch(/\/api\/entries$/);
    expect(url.searchParams.get("page")).toBe("1");
    expect(url.searchParams.get("size")).toBe("20");
    expect(url.searchParams.get("sort")).toBe("hours,asc");
    expect(url.searchParams.get("scope")).toBeNull();
  });

  it("adds scope=everyone when asked", async () => {
    const spy = stub({ content: [], totalElements: 0, page: 0, size: 20 });
    await fetchEntries({
      page: 0,
      size: 20,
      sortField: "entryDate",
      sortDir: "desc",
      everyone: true,
    });
    expect(urlOf(spy).searchParams.get("scope")).toBe("everyone");
  });

  it("reads the daily totals with the range and scope", async () => {
    const spy = stub({
      content: [{ date: "2026-12-11", userId: null, totalHours: 7 }],
      totalElements: 1,
      page: 0,
      size: 50,
      holidays: [],
      holidaysAvailable: true,
    });
    const totals = await fetchDailyTotals("2026-12-01", "2026-12-31", true);
    const url = urlOf(spy);
    expect(url.pathname).toMatch(/daily-totals$/);
    expect(url.searchParams.get("from")).toBe("2026-12-01");
    expect(url.searchParams.get("to")).toBe("2026-12-31");
    expect(url.searchParams.get("scope")).toBe("everyone");
    expect(totals.content[0]?.totalHours).toBe(7);
  });

  it("reads a bare list of entries, filling what a page's rows carry", async () => {
    stub([{ id: 1, date: "2026-12-10", entryDate: "2026-12-10", hours: 3, note: "n" }]);
    const page = await fetchEntries({
      page: 0,
      size: 20,
      sortField: "entryDate",
      sortDir: "desc",
      everyone: false,
    });
    expect(page.fromList).toBe(true);
    expect(page.content[0]).toMatchObject({ entryDate: "2026-12-10", locked: false, note: "n" });
    stub([]);
    expect(
      (
        await fetchEntries({
          page: 0,
          size: 20,
          sortField: "entryDate",
          sortDir: "desc",
          everyone: false,
        })
      ).content,
    ).toEqual([]);
  });

  it("retries the entries list only after a 401", () => {
    expect(retryOnlyAfter401(0, new ApiError("x", 401))).toBe(true);
    expect(retryOnlyAfter401(2, new ApiError("x", 401))).toBe(false);
    expect(retryOnlyAfter401(0, new ApiError("x", 500))).toBe(false);
  });

  it("fails with the status when a read is refused", async () => {
    stub({}, 500);
    await expect(
      fetchEntries({ page: 0, size: 20, sortField: "entryDate", sortDir: "desc", everyone: false }),
    ).rejects.toMatchObject({ status: 500 });
  });

  it("locks a week with a POST", async () => {
    const spy = stub({}, 201);
    await lockWeek("2026-12-14");
    expect(firstUrl(spy)).toMatch(/weeks\/2026-12-14\/lock$/);
    expect(spy.mock.calls[0]?.[1]?.method).toBe("POST");
  });

  it("says when a lock is refused", async () => {
    stub({}, 409);
    await expect(lockWeek("2026-12-14")).rejects.toMatchObject({ status: 409 });
  });

  it("finds Mondays and adds days", () => {
    expect(mondayOf("2026-12-20")).toBe("2026-12-14");
    expect(mondayOf("2026-12-14")).toBe("2026-12-14");
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(addDays("2026-12-14", -21)).toBe("2026-11-23");
  });

  it("parses the wire shapes", () => {
    expect(
      entriesPageSchema.safeParse({
        content: [
          {
            id: 1,
            userId: "u",
            entryDate: "2026-12-11",
            hours: 2,
            note: null,
            createdAt: "t",
            locked: true,
          },
        ],
        totalElements: 1,
        page: 0,
        size: 20,
      }).success,
    ).toBe(true);
    expect(dailyTotalsSchema.safeParse({}).success).toBe(false);
  });
});
