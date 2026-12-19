import { expect, test } from "@playwright/test";

test("the entry page shows its heading and asks for sign-in", async ({ page }) => {
  await page.goto("/record-time-entry");
  await expect(page.getByRole("heading", { name: "Record time entry" })).toBeVisible();
  await expect(page.getByLabel("Date")).toHaveCount(0);
});

test("saving an entry with no token answers 401", async ({ request }) => {
  const res = await request.post("/api/entries", { data: { date: "2026-01-01", hours: 1 } });
  expect(res.status()).toBe(401);
});
