import { expect, test } from "@playwright/test";
import { dateOf, listEntries, listOf, lockWeek, saveEntry } from "../support/api";
import { bearer, person, startIdp, type Idp } from "../support/idp";

// Each case locks a Monday of its own: a lock is permanent, and the spec files share one database.
let idp: Idp;
test.beforeAll(async () => {
  idp = await startIdp();
});
test.afterAll(async () => {
  await idp.stop();
});

const noteOf = (e: Record<string, unknown>) => String(e.note ?? "");

// case: CGNZ96-C-0006@v1
test("[CGNZ96-C-0006] locking a week stores it: it is final and its entries read as locked", async ({
  request,
}) => {
  const admin = person("Admin");
  const user = person("Reader");
  const saved = await saveEntry(request, user, { date: "2026-11-30", hours: 2, note: "c6-before" });
  expect(saved.ok()).toBe(true);
  const res = await lockWeek(request, admin, "2026-11-30");
  expect(res.status()).toBeGreaterThanOrEqual(200);
  expect(res.status()).toBeLessThan(300);
  // The row exists: the same Monday cannot be locked a second time.
  const again = await lockWeek(request, admin, "2026-11-30");
  expect(again.status()).toBeGreaterThanOrEqual(400);
  const list = listOf(await (await listEntries(request, user)).json());
  const mine = list.find((e) => noteOf(e) === "c6-before");
  expect(mine?.locked).toBe(true);
});

// case: CGNZ96-C-0007@v1
test("[CGNZ96-C-0007] a locked week is still stored later and cannot be locked again", async ({
  request,
}) => {
  const admin = person("Admin");
  const user = person("Reader");
  expect((await saveEntry(request, user, { date: "2026-10-05", hours: 1, note: "c7" })).ok()).toBe(true);
  expect((await lockWeek(request, admin, "2026-10-05")).ok()).toBe(true);
  // A later read, as another Admin: the week is still locked, unchanged.
  const later = person("Admin");
  expect((await lockWeek(request, later, "2026-10-05")).status()).toBeGreaterThanOrEqual(400);
  const list = listOf(await (await listEntries(request, user)).json());
  expect(list.find((e) => noteOf(e) === "c7")?.locked).toBe(true);
  const refused = await saveEntry(request, user, { date: "2026-10-06", hours: 1, note: "c7-late" });
  expect(refused.status()).toBeGreaterThanOrEqual(400);
});

// case: CGNZ96-C-0020@v1
test("[CGNZ96-C-0020] an Admin locks the week of Monday 2026-12-14 Monday to Sunday", async ({
  request,
}) => {
  const admin = person("Admin");
  const user = person("Reader");
  const res = await lockWeek(request, admin, "2026-12-14");
  expect(res.status()).toBeGreaterThanOrEqual(200);
  expect(res.status()).toBeLessThan(300);
  // Monday and Sunday are both inside the lock; the days either side are not.
  for (const day of ["2026-12-14", "2026-12-20"]) {
    const r = await saveEntry(request, user, { date: day, hours: 1, note: `c20-${day}` });
    expect(r.status(), day).toBeGreaterThanOrEqual(400);
  }
  const before = await saveEntry(request, user, { date: "2026-12-13", hours: 1, note: "c20-before" });
  expect(before.ok()).toBe(true);
  const dates = listOf(await (await listEntries(request, user)).json()).map(dateOf);
  expect(dates).not.toContain("2026-12-14");
  expect(dates).not.toContain("2026-12-20");
});

// case: CGNZ96-C-0021@v1
test("[CGNZ96-C-0021] a Reader cannot lock a week", async ({ request }) => {
  const reader = person("Reader");
  const res = await lockWeek(request, reader, "2026-10-12");
  expect(res.status()).toBe(403);
  // Nothing was locked: an entry in that week still saves.
  const ok = await saveEntry(request, reader, { date: "2026-10-13", hours: 1, note: "c21" });
  expect(ok.ok()).toBe(true);
});

// case: CGNZ96-C-0022@v1
test("[CGNZ96-C-0022] a new entry in a locked week is refused for a Reader and an Admin", async ({
  request,
}) => {
  const admin = person("Admin");
  const reader = person("Reader");
  expect((await lockWeek(request, admin, "2026-11-16")).ok()).toBe(true);
  for (const [who, note] of [
    [reader, "c22-reader"],
    [admin, "c22-admin"],
  ] as const) {
    const res = await saveEntry(request, who, { date: "2026-11-18", hours: 3, note });
    expect(res.status(), note).toBeGreaterThanOrEqual(400);
    expect(res.status(), note).toBeLessThan(500);
    const body = await res.text();
    expect(body).not.toMatch(/at com\.|Exception/);
  }
  const all = listOf(await (await listEntries(request, admin, "scope=everyone&size=100")).json());
  expect(all.filter((e) => dateOf(e) === "2026-11-18")).toHaveLength(0);
});

// case: CGNZ96-C-0023@v1
test("[CGNZ96-C-0023] an entry in a locked week cannot be changed", async ({ request }) => {
  const admin = person("Admin");
  const reader = person("Reader");
  expect((await saveEntry(request, reader, { date: "2026-11-09", hours: 4, note: "c23" })).ok()).toBe(true);
  expect((await lockWeek(request, admin, "2026-11-09")).ok()).toBe(true);
  const entry = listOf(await (await listEntries(request, reader)).json()).find(
    (e) => noteOf(e) === "c23",
  );
  expect(entry).toBeTruthy();
  for (const who of [reader, admin]) {
    for (const method of ["put", "patch"] as const) {
      const res = await request[method](`/api/entries/${entry?.id}`, {
        headers: bearer(who),
        data: { date: "2026-11-09", entryDate: "2026-11-09", hours: 9, note: "c23-changed" },
      });
      expect(res.status(), `${method}`).toBeGreaterThanOrEqual(400);
    }
  }
  const after = listOf(await (await listEntries(request, reader)).json()).find(
    (e) => e.id === entry?.id,
  );
  expect(Number(after?.hours)).toBe(4);
  expect(noteOf(after ?? {})).toBe("c23");
});
