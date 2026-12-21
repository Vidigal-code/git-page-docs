import { expect, test } from "@playwright/test";

const pagePath = "/v/0.0.13/?lang=en&menu=en&id=50";

test("the container picker changes only outer borders and keeps the selection in a shareable URL", async ({ page, isMobile }) => {
  await page.goto(pagePath, { waitUntil: "domcontentloaded" });
  const main = page.getByRole("main");
  const cards = main.getByRole("article");
  await expect(cards).toHaveCount(5);
  await expect(cards.first()).toHaveCSS("border-top-width", "1px");
  const next = main.getByRole("button", { name: "Next page", exact: true }).first();
  const buttonBorder = await next.evaluate(element => getComputedStyle(element).borderTop);
  if (isMobile) await page.getByRole("button", { name: "Menu", exact: true }).click();
  const name = "Container style";
  await page.getByRole("button", { name, exact: true }).click();
  const picker = page.getByRole(isMobile ? "dialog" : "list", { name });
  await expect(picker.getByRole("button", { name: "Classic" })).toHaveAttribute("aria-current", "true");
  await picker.getByRole("button", { name: "Modern" }).click();
  await expect(picker).toBeHidden();
  await expect(page).toHaveURL(/containerMode=modern/);
  for (const card of await cards.all()) await expect(card).toHaveCSS("border-top-width", "0px");
  await expect(next).toHaveCSS("border-top", buttonBorder);
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(cards).toHaveCount(5);
  await expect(cards.last()).toHaveCSS("border-top-width", "0px");
  await page.goto(pagePath + "&containerMode=classic", { waitUntil: "domcontentloaded" });
  await expect(cards.first()).toHaveCSS("border-top-width", "1px");
});
