import { test } from "@playwright/test";

test("contact form local smoke", async ({ page }) => {
  const baseUrl = process.env.SMOKE_URL ?? "http://localhost:3001";
  const result = {
    initial: {},
    invalidSubmit: {},
    placeholderSubmit: {},
    narrow: {},
  };

  await page.goto(baseUrl, { waitUntil: "networkidle" });

  result.initial.title = await page.title();
  result.initial.hasHeading = await page
    .getByRole("heading", {
      name: "Send email from Next.js and save every message.",
    })
    .isVisible();
  result.initial.hasProofPanel = await page
    .getByText("Last submission")
    .isVisible();
  result.initial.hasSubmit = await page
    .getByRole("button", { name: "Send message" })
    .isVisible();

  await page.getByRole("button", { name: "Send message" }).click();
  await page.getByText("Fix the highlighted fields and try again.").waitFor({
    state: "visible",
    timeout: 10000,
  });

  result.invalidSubmit.formError = await page
    .getByText("Fix the highlighted fields and try again.")
    .isVisible();
  result.invalidSubmit.fieldErrorCount = await page
    .locator("p.text-base.font-medium.text-red-700")
    .count();

  await page.getByPlaceholder("Ada Lovelace").fill("Ada Lovelace");
  await page.getByPlaceholder("ada@example.com").fill("ADA@EXAMPLE.COM");
  await page.getByPlaceholder("Project inquiry").fill("Project inquiry");
  await page
    .getByPlaceholder("Tell us what you want to build...")
    .fill(
      "I want to test the local contact form smoke without real provider credentials.",
    );
  await page.getByRole("button", { name: "Send message" }).click();
  await page.getByText("We could not save your message. Please try again.").waitFor({
    state: "visible",
    timeout: 10000,
  });

  result.placeholderSubmit.saveFailure = await page
    .getByText("We could not save your message. Please try again.")
    .isVisible();
  result.placeholderSubmit.rowIdDefault = await page
    .getByText("Row ID: not submitted yet")
    .isVisible();
  result.placeholderSubmit.emailDefault = await page
    .getByText("Email status: not sent yet")
    .isVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload({ waitUntil: "networkidle" });
  const bodyBox = await page.locator("body").boundingBox();
  result.narrow.viewport = page.viewportSize();
  result.narrow.bodyWidth = bodyBox?.width;
  result.narrow.hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  result.narrow.hasHeading = await page
    .getByRole("heading", {
      name: "Send email from Next.js and save every message.",
    })
    .isVisible();
  result.narrow.hasForm = await page
    .getByRole("heading", { name: "Contact the team" })
    .isVisible();

  console.log(`SMOKE_RESULT ${JSON.stringify(result)}`);
});
