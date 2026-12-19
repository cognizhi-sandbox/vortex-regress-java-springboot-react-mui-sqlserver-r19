import { expect, test } from "@playwright/test";
import { dailyTotals, saveEntry, totalFor } from "../support/api";
import { startHolidays, type HolidaysStub } from "../support/holidays";
import { person, startIdp, type Idp } from "../support/idp";

// The Holidays stand-in is on 9182; the application's setting for holidays.v3 is expected to point
// there under the acceptance profile.
let idp: Idp;
let holidays: HolidaysStub;
test.beforeAll(async () => {
  idp = await startIdp();
  holidays = await startHolidays();
});
test.afterAll(async () => {
  await holidays.stop();
  await idp.stop();
});
test.beforeEach(() => {
  holidays.mode = "ok";
  holidays.requests.length = 0;
});

const RANGE = "from=2026-10-01&to=2026-10-31";

// case: CGNZ96-C-0013@v1
test("[CGNZ96-C-0013] a public holiday on a charted date is marked", async ({ request }) => {
  const user = person("Reader", "NZ");
  expect((await saveEntry(request, user, { date: "2026-10-26", hours: 5, note: "c13" })).ok()).toBe(true);
  const res = await dailyTotals(request, user, RANGE);
  expect(res.status()).toBe(200);
  const text = await res.text();
  expect(holidays.requests.length).toBeGreaterThan(0);
  expect(text).toContain(holidays.holiday.name);
  expect(text).toContain("2026-10-26");
  expect(totalFor(JSON.parse(text), "2026-10-26")).toContain(5);
});

// case: CGNZ96-C-0014@v1
test("[CGNZ96-C-0014] the country claim NZ is the country asked of the Holidays service", async ({
  request,
}) => {
  const user = person("Reader", "NZ");
  expect((await dailyTotals(request, user, RANGE)).status()).toBe(200);
  expect(holidays.requests.length).toBeGreaterThan(0);
  for (const path of holidays.requests) expect(path).toMatch(/^\/api\/v3\/PublicHolidays\/\d{4}\/NZ$/);
});

// case: CGNZ96-C-0015@v1
test("[CGNZ96-C-0015] with no country claim the configured default country is asked", async ({
  request,
}) => {
  const user = person("Reader");
  expect((await dailyTotals(request, user, RANGE)).status()).toBe(200);
  expect(holidays.requests.length).toBeGreaterThan(0);
  for (const path of holidays.requests) {
    expect(path).toMatch(/^\/api\/v3\/PublicHolidays\/\d{4}\/[A-Z]{2}$/);
    expect(path).not.toMatch(/\/NZ$/);
  }
});

// case: CGNZ96-C-0016@v1
test("[CGNZ96-C-0016] the chart is still served, without holiday marks, when Holidays answers 503 or hangs", async ({
  request,
}) => {
  test.setTimeout(120_000);
  const user = person("Reader", "NZ");
  expect((await saveEntry(request, user, { date: "2026-10-26", hours: 6, note: "c16" })).ok()).toBe(true);
  for (const mode of ["503", "hang"] as const) {
    holidays.mode = mode;
    const res = await dailyTotals(request, user, RANGE);
    expect(res.status(), mode).toBe(200);
    const text = await res.text();
    expect(holidays.requests.length, mode).toBeGreaterThan(0);
    expect(text, mode).not.toContain(holidays.holiday.name);
    expect(totalFor(JSON.parse(text), "2026-10-26"), mode).toContain(6);
  }
});
