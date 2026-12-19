import { expect, test, type Page } from "@playwright/test";

// The application's primary areas (design.md of the bootstrap change).
const AREAS = [/record a time entry/i, /review entries/i];

async function navHrefs(page: Page): Promise<string[]> {
  const links = page.getByRole("navigation").first().getByRole("link");
  const hrefs = await links.evaluateAll((els) =>
    els.map((e) => new URL((e as HTMLAnchorElement).href).pathname),
  );
  return hrefs;
}

// case: CGNZ96-C-0001@v1
test("[CGNZ96-C-0001] the root route shows a landing page linking to every primary area", async ({
  page,
}) => {
  await page.goto("/");
  const main = page.getByRole("main");
  await expect(main).toBeVisible();
  const navTargets = (await navHrefs(page)).filter((h) => h !== "/");
  expect(navTargets.length).toBeGreaterThanOrEqual(AREAS.length);
  for (const area of AREAS) {
    await expect(main.getByRole("link", { name: area })).toBeVisible();
    await expect(page.getByRole("navigation").first().getByRole("link", { name: area })).toBeVisible();
  }
  for (const target of navTargets) {
    await expect(main.locator(`a[href$="${target}"]`).first()).toBeVisible();
  }
});

// case: CGNZ96-C-0002@v1
test("[CGNZ96-C-0002] the global navigation with a home link is on every page", async ({
  page,
}) => {
  await page.goto("/");
  const routes = Array.from(new Set(["/", ...(await navHrefs(page))]));
  expect(routes.length).toBeGreaterThan(AREAS.length);
  for (const route of routes) {
    await page.goto(route);
    const nav = page.getByRole("navigation").first();
    await expect(nav).toBeVisible();
    await expect(nav.getByRole("link", { name: /home/i })).toBeVisible();
    for (const area of AREAS) await expect(nav.getByRole("link", { name: area })).toBeVisible();
  }
  const other = routes.find((r) => r !== "/") as string;
  await page.goto(other);
  await page.getByRole("navigation").first().getByRole("link", { name: /home/i }).click();
  await expect(page).toHaveURL(/\/$/);
});
