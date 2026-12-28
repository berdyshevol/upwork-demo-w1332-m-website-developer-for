import { test, expect, Page } from "@playwright/test";

async function toEnglish(page: Page) {
  await page.getByTestId("lang-en").click();
  await expect(page.getByTestId("lang-en")).toHaveAttribute("aria-pressed", "true");
}

test("AC1: two hours of Dari interpreting returns exactly €180 ex-VAT", async ({ page }) => {
  await page.goto("/");
  await toEnglish(page);
  await page.getByTestId("type-interpreting").click();
  await page.getByLabel("Source language").selectOption("nl");
  await page.getByLabel("Target language").selectOption("prs");
  await page.getByLabel("Duration (hours)").fill("2");
  await expect(page.getByTestId("rate")).toHaveText("€90.00 / hour");
  await expect(page.getByTestId("ex-vat")).toHaveText("€180.00");
  await expect(page.getByTestId("vat")).toHaveText("€37.80");
  await expect(page.getByTestId("inc-vat")).toHaveText("€217.80");
  // a non-discounted pair falls back to €95/hr
  await page.getByLabel("Target language").selectOption("tr");
  await expect(page.getByTestId("ex-vat")).toHaveText("€190.00");
});

test("AC2: 500 certified Urdu words at 24h urgency returns exactly €150 ex-VAT", async ({ page }) => {
  await page.goto("/");
  await toEnglish(page);
  await page.getByTestId("type-translation").click();
  await page.getByLabel("Source language").selectOption("nl");
  await page.getByLabel("Target language").selectOption("ur");
  await page.getByLabel("Certified (sworn) translation").check();
  await page.getByLabel("Word count").fill("500");
  await page.getByLabel("Delivery").selectOption("24h");
  await expect(page.getByTestId("ex-vat")).toHaveText("€150.00");
  await expect(page.getByTestId("inc-vat")).toHaveText("€181.50");
  // uncertified falls to €0.18/word: 500 × 0.18 × 2 = 180
  await page.getByLabel("Certified (sworn) translation").uncheck();
  await expect(page.getByTestId("ex-vat")).toHaveText("€180.00");
  // 48h urgency: 500 × 0.18 × 1.5 = 135
  await page.getByLabel("Delivery").selectOption("48h");
  await expect(page.getByTestId("ex-vat")).toHaveText("€135.00");
});

test("AC3: unsupported pair or Other shows Route to staff, never a blank estimate", async ({ page }) => {
  await page.goto("/");
  await toEnglish(page);
  await page.getByTestId("type-translation").click();
  await page.getByLabel("Source language").selectOption("nl");
  await page.getByLabel("Target language").selectOption("other");
  await page.getByLabel("Word count").fill("300");
  await expect(page.getByTestId("route-to-staff")).toContainText("Route to staff — price on request");
  await expect(page.getByTestId("ex-vat")).toHaveCount(0);

  // unsupported pair without Dutch on either side
  await page.getByLabel("Source language").selectOption("en");
  await page.getByLabel("Target language").selectOption("fr");
  await expect(page.getByTestId("route-to-staff")).toBeVisible();

  // interpreting with Other
  await page.getByTestId("type-interpreting").click();
  await page.getByLabel("Source language").selectOption("other");
  await page.getByLabel("Target language").selectOption("nl");
  await page.getByLabel("Duration (hours)").fill("3");
  await expect(page.getByTestId("route-to-staff")).toBeVisible();
});

test("AC4: submitting yields a reference code; it appears in /staff and Approve flips status", async ({ page }) => {
  await page.goto("/");
  await toEnglish(page);
  await page.getByTestId("type-translation").click();
  await page.getByLabel("Source language").selectOption("nl");
  await page.getByLabel("Target language").selectOption("ur");
  await page.getByLabel("Certified (sworn) translation").check();
  await page.getByLabel("Word count").fill("400");
  await page.getByLabel("Delivery").selectOption("24h");
  await page.getByLabel("Your name").fill("Amina Rahimi");
  await page.getByLabel("Email").fill("amina@example.nl");
  await expect(page.getByTestId("ex-vat")).toHaveText("€120.00");
  await page.getByRole("button", { name: "Review request" }).click();

  await expect(page).toHaveURL(/\/review/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Review your request");
  // edit on the review screen
  await page.getByLabel("Word count").fill("500");
  await expect(page.getByTestId("ex-vat")).toHaveText("€150.00");
  await page.getByRole("button", { name: "Submit quote request" }).click();

  const ref = page.getByTestId("reference");
  await expect(ref).toHaveText(/^TR-\d{4}$/);
  const code = (await ref.textContent())!.trim();

  // survives a reload
  await page.goto("/staff");
  await toEnglish(page);
  const row = page.getByTestId(`quote-${code}`);
  await expect(row).toBeVisible();
  await expect(row).toContainText("Amina Rahimi");
  await expect(row).toContainText("€150.00");
  await expect(row.getByTestId("status")).toHaveText("Pending");
  // seeded quotes are listed too
  await expect(page.getByTestId("quote-TR-1038")).toBeVisible();
  await row.getByRole("button", { name: "Approve" }).click();
  await expect(row.getByTestId("status")).toHaveText("Approved");
  await page.reload();
  await expect(page.getByTestId(`quote-${code}`).getByTestId("status")).toHaveText(/Approved|Goedgekeurd/);
});

test("AC5: language toggle switches the whole UI between Dutch and English without reload", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Offerte aanvragen");
  await expect(page.getByTestId("type-interpreting")).toHaveText(/Tolk/);
  await expect(page.getByTestId("type-translation")).toHaveText(/Vertalingen/);
  await page.evaluate(() => ((window as unknown as { __noReload: string }).__noReload = "yes"));
  await page.getByTestId("lang-en").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Request a quote");
  await expect(page.getByTestId("type-interpreting")).toHaveText(/Interpreting/);
  await expect(page.getByTestId("type-translation")).toHaveText(/Translation/);
  await expect(page.getByLabel("Source language")).toBeVisible();
  await expect(page.locator("option[value=nl]").first()).toHaveText("Dutch");
  expect(await page.evaluate(() => (window as unknown as { __noReload?: string }).__noReload)).toBe("yes");
  await page.getByTestId("lang-nl").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Offerte aanvragen");
  await expect(page.getByLabel("Brontaal")).toBeVisible();
  await expect(page.locator("option[value=nl]").first()).toHaveText("Nederlands");
  expect(await page.evaluate(() => (window as unknown as { __noReload?: string }).__noReload)).toBe("yes");
});
