import { expect, test, type Page } from "@playwright/test";
import { person, startIdp, type Idp } from "../../review-entries/support/idp";

// The shared shell and state frames are checked through the running application, because the
// acceptance runner executes only Playwright specs. A page is rendered in a browser, its API
// mocked at the network. The empty and error frames are found by test id `empty-frame` and
// `error-frame`; the error frame's retry control is a button named "Retry".
// The data page is behind sign-in, so the stand-in provider signs a Reader in and only the page's
// own data calls (/api/entries...) are mocked: the sign-in configuration is left to the application.
const DATA_PAGE = "/review-entries";
let idp: Idp;
test.beforeAll(async () => {
  idp = await startIdp();
});
test.afterAll(async () => {
  await idp.stop();
});

async function signInAndOpen(page: Page) {
  idp.signInAs(person("Reader"));
  await page.goto(DATA_PAGE);
  const signIn = page.getByRole("button", { name: /sign in/i }).first();
  if (await signIn.isVisible({ timeout: 3000 }).catch(() => false)) await signIn.click();
}

// case: CGNZ96-C-0003@v1
test("[CGNZ96-C-0003] page content renders inside the shared header, navigation and footer", async ({
  page,
}) => {
  await page.goto("/");
  const header = page.getByRole("banner");
  const nav = page.getByRole("navigation").first();
  const main = page.getByRole("main");
  const footer = page.getByRole("contentinfo");
  await expect(header).toBeVisible();
  await expect(nav).toBeVisible();
  await expect(footer).toBeVisible();
  await expect(main).toBeVisible();
  await expect(main.getByRole("heading").first()).toBeVisible();
  // The page content sits in main, between the header and the footer.
  const [h, m, f] = await Promise.all([
    header.boundingBox(),
    main.boundingBox(),
    footer.boundingBox(),
  ]);
  expect(h && m && f).toBeTruthy();
  expect(m!.y).toBeGreaterThanOrEqual(h!.y + h!.height - 1);
  expect(f!.y).toBeGreaterThanOrEqual(m!.y + m!.height - 1);
  expect(await main.locator("header, footer, nav").count()).toBe(0);
});

// case: CGNZ96-C-0004@v1
test("[CGNZ96-C-0004] a page with no data renders the shared empty frame", async ({ page }) => {
  await page.route("**/api/entries**", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" }),
  );
  await signInAndOpen(page);
  const frame = page.getByTestId("empty-frame");
  await expect(frame).toBeVisible();
  // The frame replaces the page content: no data table is shown beside it.
  await expect(page.getByRole("grid")).toHaveCount(0);
  await expect(page.getByRole("table")).toHaveCount(0);
});

// case: CGNZ96-C-0005@v1
test("[CGNZ96-C-0005] a failed load renders the shared error frame and retry loads the data", async ({
  page,
}) => {
  let calls = 0;
  await page.route("**/api/entries**", (route) => {
    if (new URL(route.request().url()).pathname.endsWith("/daily-totals")) {
      return route.fulfill({ status: 200, contentType: "application/json", body: "[]" });
    }
    calls += 1;
    if (calls === 1) {
      return route.fulfill({ status: 500, contentType: "application/json", body: "{}" });
    }
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([
        { id: 1, date: "2026-12-10", entryDate: "2026-12-10", hours: 3, note: "shell-c5-loaded" },
      ]),
    });
  });
  await signInAndOpen(page);
  const frame = page.getByTestId("error-frame");
  await expect(frame).toBeVisible();
  await frame.getByRole("button", { name: /retry/i }).click();
  await expect(page.getByTestId("error-frame")).toHaveCount(0);
  // The page content appears from the successful response.
  await expect(page.getByRole("main")).toContainText("shell-c5-loaded");
  expect(calls).toBeGreaterThanOrEqual(2);
});
