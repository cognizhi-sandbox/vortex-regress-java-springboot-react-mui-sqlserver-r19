import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import { daysFromToday, entriesOf, today } from "../support/api";
import { bearer, person, startIdp, type Idp, type Person } from "../support/idp";
import { startNotification, type NotificationStub } from "../support/notification";

let idp: Idp;
let notification: NotificationStub;
test.beforeAll(async () => {
  idp = await startIdp();
  notification = await startNotification();
});
test.afterAll(async () => {
  await notification.stop();
  await idp.stop();
});

/** Opens the entry form through the navigation, signed in as `who` by the stand-in provider. */
async function openForm(page: Page, who: Person) {
  idp.signInAs(who);
  await page.goto("/");
  await page.getByRole("navigation").first().getByRole("link", { name: /record a time entry/i }).click();
  const signIn = page.getByRole("button", { name: /sign in/i }).first();
  if (await signIn.isVisible({ timeout: 3000 }).catch(() => false)) await signIn.click();
  await expect(page.getByLabel("Date")).toBeVisible({ timeout: 20_000 });
}

async function fill(page: Page, date: string, hours: string, note: string) {
  await page.getByLabel("Date").fill(date);
  await page.getByLabel("Hours").fill(hours);
  await page.getByLabel("Note").fill(note);
}

async function saveThroughForm(page: Page, request: APIRequestContext, role: "Reader" | "Admin", key: string) {
  const who = person(role);
  const note = `${key}-form`;
  await openForm(page, who);
  await fill(page, today(), "2.5", note);
  const saving = page.waitForResponse(
    (r) => r.request().method() === "POST" && new URL(r.url()).pathname.endsWith("/api/entries"),
  );
  await page.getByRole("button", { name: "Save" }).click();
  const res = await saving;
  // The form's own POST is the evidence: no list route exists until Review entries is built.
  expect(res.status()).toBeLessThan(300);
  const sent = res.request().postDataJSON() as Record<string, unknown>;
  expect(sent.note).toBe(note);
  expect(Number(sent.hours)).toBe(2.5);
  // Once the list route exists, the saved entry must also be readable back.
  const list = await request.get("/api/entries", { headers: bearer(who) });
  if (list.status() !== 404 && list.status() !== 405) {
    const stored = (await entriesOf(request, who)).find((e) => e.note === note);
    expect(Number(stored?.hours)).toBe(2.5);
  }
}

// case: CGNZ96-C-0035@v1
test("[CGNZ96-C-0035] a signed-in Reader saves an entry through the form", async ({ page, request }) => {
  await saveThroughForm(page, request, "Reader", "c35");
});

// case: CGNZ96-C-0036@v1
test("[CGNZ96-C-0036] a signed-in Admin saves an entry through the form", async ({ page, request }) => {
  await saveThroughForm(page, request, "Admin", "c36");
});

async function expectBlocked(page: Page, date: string, hours: string) {
  const posts: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST" && new URL(r.url()).pathname.endsWith("/api/entries")) posts.push(r.url());
  });
  await fill(page, date, hours, "blocked");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.locator('[role="alert"], .Mui-error, [aria-invalid="true"]').first()).toBeVisible();
  expect(posts).toHaveLength(0);
}

// case: CGNZ96-C-0038@v1
test("[CGNZ96-C-0038] the form blocks hours 25 and sends no request", async ({ page }) => {
  await openForm(page, person("Reader"));
  await expectBlocked(page, today(), "25");
});

// case: CGNZ96-C-0039@v1
test("[CGNZ96-C-0039] the form blocks a future date and sends no request", async ({ page }) => {
  await openForm(page, person("Reader"));
  await expectBlocked(page, daysFromToday(2), "3");
});
