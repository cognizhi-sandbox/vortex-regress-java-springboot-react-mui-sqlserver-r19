import { expect, test, type Page } from "@playwright/test";
import { lockWeek, saveEntry } from "../support/api";
import { bearer, person, startIdp, type Idp, type Person } from "../support/idp";

const PAGE = "/review-entries";
let idp: Idp;
test.beforeAll(async () => {
  idp = await startIdp();
});
test.afterAll(async () => {
  await idp.stop();
});

/** Opens the review page signed in as `who` (the stand-in provider signs the browser in). */
async function openReview(page: Page, who: Person) {
  idp.signInAs(who);
  await page.goto(PAGE);
  const signIn = page.getByRole("button", { name: /sign in/i }).first();
  if (await signIn.isVisible({ timeout: 3000 }).catch(() => false)) await signIn.click();
  await expect(page.getByRole("grid")).toBeVisible({ timeout: 20_000 });
}


/** The order the given notes appear in the table, top first. */
async function order(page: Page, notes: string[]) {
  const text = await page.getByRole("grid").innerText();
  return notes
    .filter((n) => text.includes(n))
    .sort((a, b) => text.indexOf(a) - text.indexOf(b));
}

// case: CGNZ96-C-0008@v1
test("[CGNZ96-C-0008] a Reader's own entries are listed newest first and nobody else's", async ({
  page,
  request,
}) => {
  const reader = person("Reader");
  const other = person("Reader");
  for (const [date, note] of [
    ["2026-12-07", "c8-oldest"],
    ["2026-12-10", "c8-newest"],
    ["2026-12-08", "c8-middle"],
  ] as const) {
    expect((await saveEntry(request, reader, { date, hours: 1, note })).ok()).toBe(true);
  }
  expect((await saveEntry(request, other, { date: "2026-12-11", hours: 1, note: "c8-someone-else" })).ok()).toBe(true);
  await openReview(page, reader);
  const grid = page.getByRole("grid");
  await expect(grid).toContainText("c8-newest");
  await expect(grid).not.toContainText("c8-someone-else");
  expect(await order(page, ["c8-oldest", "c8-newest", "c8-middle"])).toEqual([
    "c8-newest",
    "c8-middle",
    "c8-oldest",
  ]);
});

// case: CGNZ96-C-0009@v1
test("[CGNZ96-C-0009] clicking the Hours header sorts rows by hours ascending, then descending", async ({
  page,
  request,
}) => {
  const reader = person("Reader");
  for (const [hours, note] of [
    [5, "c9-five"],
    [2, "c9-two"],
    [8, "c9-eight"],
  ] as const) {
    expect((await saveEntry(request, reader, { date: "2026-12-07", hours, note })).ok()).toBe(true);
  }
  await openReview(page, reader);
  const header = page.getByRole("columnheader", { name: /hours/i });
  await header.click();
  await expect(header).toHaveAttribute("aria-sort", "ascending");
  expect(await order(page, ["c9-five", "c9-two", "c9-eight"])).toEqual(["c9-two", "c9-five", "c9-eight"]);
  await header.click();
  await expect(header).toHaveAttribute("aria-sort", "descending");
  expect(await order(page, ["c9-five", "c9-two", "c9-eight"])).toEqual(["c9-eight", "c9-five", "c9-two"]);
});

// case: CGNZ96-C-0011@v1
test("[CGNZ96-C-0011] an Admin turning on Everyone's entries sees all users' entries and all users' totals", async ({
  page,
  request,
}) => {
  const admin = person("Admin");
  const a = person("Reader");
  const b = person("Reader");
  expect((await saveEntry(request, a, { date: "2026-12-09", hours: 3, note: "c11-a" })).ok()).toBe(true);
  expect((await saveEntry(request, b, { date: "2026-12-09", hours: 4, note: "c11-b" })).ok()).toBe(true);
  await openReview(page, admin);
  await expect(page.getByRole("grid")).not.toContainText("c11-a");
  const totals = page.waitForResponse(
    (r) => /daily-totals/.test(r.url()) && /everyone/.test(r.url()) && r.ok(),
  );
  await page.getByLabel("Everyone's entries", { exact: true }).check();
  const body = JSON.stringify(await (await totals).json());
  await expect(page.getByRole("grid")).toContainText("c11-a");
  await expect(page.getByRole("grid")).toContainText("c11-b");
  expect(body).toContain("2026-12-09");
  expect(body).toMatch(/\b7(\.0)?\b/);
});

// case: CGNZ96-C-0012@v1
test("[CGNZ96-C-0012] turning Everyone's entries off shows only the Admin's own entries and totals", async ({
  page,
  request,
}) => {
  const admin = person("Admin");
  const other = person("Reader");
  expect((await saveEntry(request, admin, { date: "2026-12-08", hours: 1, note: "c12-admin" })).ok()).toBe(true);
  expect((await saveEntry(request, other, { date: "2026-12-08", hours: 2, note: "c12-other" })).ok()).toBe(true);
  await openReview(page, admin);
  const toggle = page.getByLabel("Everyone's entries", { exact: true });
  await toggle.check();
  await expect(page.getByRole("grid")).toContainText("c12-other");
  const totals = page.waitForResponse((r) => /daily-totals/.test(r.url()) && !/everyone/.test(r.url()) && r.ok());
  await toggle.uncheck();
  const body = JSON.stringify(await (await totals).json());
  // The Admin's own day total is 1 hour; all users together would be 3.
  expect(body).toContain("2026-12-08");
  expect(body).toMatch(/\b1(\.0)?\b/);
  expect(body).not.toMatch(/\b3(\.0)?\b/);
  await expect(page.getByRole("grid")).toContainText("c12-admin");
  await expect(page.getByRole("grid")).not.toContainText("c12-other");
});

// case: CGNZ96-C-0017@v1
test("[CGNZ96-C-0017] an entry in a locked week is listed and carries a locked marker", async ({
  page,
  request,
}) => {
  const admin = person("Admin");
  const reader = person("Reader");
  expect((await saveEntry(request, reader, { date: "2026-11-24", hours: 2, note: "c17-locked" })).ok()).toBe(true);
  expect((await saveEntry(request, reader, { date: "2026-12-09", hours: 2, note: "c17-open" })).ok()).toBe(true);
  expect((await lockWeek(request, admin, "2026-11-23")).ok()).toBe(true);
  await openReview(page, reader);
  const lockedRow = page.getByRole("row").filter({ hasText: "c17-locked" });
  await expect(lockedRow).toHaveCount(1);
  await expect(lockedRow.getByText(/locked/i).or(lockedRow.getByTitle(/locked/i)).first()).toBeVisible();
  const openRow = page.getByRole("row").filter({ hasText: "c17-open" });
  await expect(openRow.getByText(/locked/i).or(openRow.getByTitle(/locked/i))).toHaveCount(0);
});

// case: CGNZ96-C-0018@v1
test("[CGNZ96-C-0018] a Reader is not offered Everyone's entries", async ({ page, browser }) => {
  await openReview(page, person("Reader"));
  await expect(page.getByLabel("Everyone's entries", { exact: true })).toHaveCount(0);
  await expect(page.getByText(/everyone's entries/i)).toHaveCount(0);
  // The control does show for an Admin, so its absence above means something.
  // The Reader's session is kept in the page's sessionStorage, so the Admin signs in in a fresh browser context.
  const adminContext = await browser.newContext();
  try {
    const adminPage = await adminContext.newPage();
    await openReview(adminPage, person("Admin"));
    await expect(adminPage.getByLabel("Everyone's entries", { exact: true })).toBeVisible();
  } finally {
    await adminContext.close();
  }
});

// case: CGNZ96-C-0024@v1
test("[CGNZ96-C-0024] no unlock control on the page and no unlock endpoint in the API", async ({
  page,
  request,
}) => {
  const admin = person("Admin");
  expect((await lockWeek(request, admin, "2026-11-02")).ok()).toBe(true);
  await openReview(page, admin);
  await expect(page.getByRole("button", { name: /unlock/i })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /unlock/i })).toHaveCount(0);
  await expect(page.getByRole("checkbox", { name: /unlock/i })).toHaveCount(0);
  // The backend (:8181) serves the contract; the frontend dev server proxies only /api.
  // The documented API has no path that unlocks or removes a week's lock.
  const docs = await request.get("http://127.0.0.1:8181/v3/api-docs");
  expect(docs.status()).toBe(200);
  const spec = (await docs.json()) as { paths: Record<string, Record<string, unknown>> };
  const paths = Object.keys(spec.paths);
  expect(paths.some((p) => p.includes("/weeks/"))).toBe(true);
  expect(paths.filter((p) => /unlock/i.test(p))).toEqual([]);
  for (const [p, methods] of Object.entries(spec.paths)) {
    if (p.includes("/weeks/")) expect(Object.keys(methods)).not.toContain("delete");
  }
  // And trying anyway does not lift the lock.
  for (const [method, url] of [
    ["delete", "/api/weeks/2026-11-02/lock"],
    ["delete", "/api/weeks/2026-11-02"],
    ["post", "/api/weeks/2026-11-02/unlock"],
  ] as const) {
    const res = await request[method](url, { headers: bearer(admin) });
    expect(res.status(), url).toBeGreaterThanOrEqual(400);
  }
  const still = await saveEntry(request, admin, { date: "2026-11-03", hours: 1, note: "c24" });
  expect(still.status()).toBeGreaterThanOrEqual(400);
});
