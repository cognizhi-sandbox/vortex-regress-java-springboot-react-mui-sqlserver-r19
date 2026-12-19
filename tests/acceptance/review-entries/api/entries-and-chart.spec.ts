import { expect, test } from "@playwright/test";
import { dailyTotals, dateOf, listEntries, listOf, saveEntry, totalFor } from "../support/api";
import { person, startIdp, type Idp } from "../support/idp";

let idp: Idp;
test.beforeAll(async () => {
  idp = await startIdp();
});
test.afterAll(async () => {
  await idp.stop();
});

// case: CGNZ96-C-0010@v1
test("[CGNZ96-C-0010] two entries of 3 and 4 hours on one date total 7 hours from the totals endpoint", async ({
  request,
}) => {
  const user = person("Reader");
  expect((await saveEntry(request, user, { date: "2026-12-11", hours: 3, note: "c10-a" })).ok()).toBe(true);
  expect((await saveEntry(request, user, { date: "2026-12-11", hours: 4, note: "c10-b" })).ok()).toBe(true);
  const res = await dailyTotals(request, user, "from=2026-12-01&to=2026-12-31");
  expect(res.status()).toBe(200);
  const totals = totalFor(await res.json(), "2026-12-11");
  expect(totals).toContain(7);
});

// case: CGNZ96-C-0019@v1
test("[CGNZ96-C-0019] a Reader asking for everyone's entries is answered 403 with no entries", async ({
  request,
}) => {
  const other = person("Reader");
  const reader = person("Reader");
  expect((await saveEntry(request, other, { date: "2026-12-09", hours: 2, note: "c19-other" })).ok()).toBe(true);
  const res = await listEntries(request, reader, "scope=everyone");
  expect(res.status()).toBe(403);
  const text = await res.text();
  expect(text).not.toContain("c19-other");
  expect(listOf(JSON.parse(text || "{}"))).toHaveLength(0);
  const totals = await dailyTotals(request, reader, "scope=everyone");
  expect(totals.status()).toBe(403);
  // An Admin may, and sees it.
  const admin = person("Admin");
  const ok = await listEntries(request, admin, "scope=everyone&size=100");
  expect(ok.status()).toBe(200);
  expect(listOf(await ok.json()).map((e) => String(e.note))).toContain("c19-other");
  // The Reader's own list holds only the Reader's entries.
  const own = listOf(await (await listEntries(request, reader)).json());
  expect(own.map(dateOf)).not.toContain("2026-12-09");
});
