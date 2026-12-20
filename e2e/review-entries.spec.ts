import { expect, test } from "@playwright/test";

test("the review page shows its heading and asks for sign-in", async ({ page }) => {
  await page.goto("/review-entries");
  await expect(page.getByRole("heading", { name: "Review entries" })).toBeVisible();
  await expect(page.getByRole("grid")).toHaveCount(0);
});

test("the review endpoints answer 401 with no token", async ({ request }) => {
  expect((await request.get("/api/entries")).status()).toBe(401);
  expect(
    (await request.get("/api/entries/daily-totals?from=2026-12-01&to=2026-12-31")).status(),
  ).toBe(401);
  expect((await request.post("/api/weeks/2026-12-14/lock")).status()).toBe(401);
});
