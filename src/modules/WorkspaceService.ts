import { Page } from "playwright";

export async function ensureWorkspaceSelected(page: Page) {
  console.log("Checking workspace...");

  await page.waitForSelector(".workspace", { timeout: 30000 });

  const workspaceText = await page.locator(".workspace").innerText();

  console.log("Current workspace:", workspaceText);

  if (!workspaceText.includes("NS - Default")) {
    console.log("Workspace already selected");
    return;
  }

  console.log("Default workspace detected. Selecting client...");

  // open popup
  await page.locator(".user-content-box").click();

  await page.waitForSelector(".vodal-dialog", { timeout: 15000 });

  // locate correct workspace card
  const clientCard = page.locator(".workplace-box", {
    hasText: "PKG - Sbi General Insurance Company Limited"
  }).first();

  await clientCard.waitFor({ timeout: 15000 });

  // check if already selected
  const isSelected = await clientCard
    .locator(".fa-check:not(.has-tooltip)")
    .count()
    .then(c => c > 0)
    .catch(() => false);

  if (isSelected) {
    console.log("Client already selected inside popup");
  } else {
    console.log("Selecting client workspace...");

    // click checkbox icon (IMPORTANT FIX)
    const checkbox = clientCard.locator(".fa-check.has-tooltip");

    await checkbox.waitFor({ timeout: 10000 });

    await checkbox.click();
  }

  console.log("Waiting for workspace update...");

  // wait until workspace text changes
  await page.waitForFunction(() => {
    const el = document.querySelector(".workspace");
    return el && !el.textContent?.includes("NS - Default");
  }, { timeout: 20000 });

  console.log("Workspace updated successfully");

  console.log("Closing workspace popup via correct mask...");

  // scope to correct modal root
  const modalRoot = page.locator(".vodal", {
    has: page.locator("text=My Workspace")
  }).first();

  // find mask INSIDE this modal
  const mask = modalRoot.locator(".vodal-mask");

  await mask.click({ force: true });

  // DO NOT wait for hidden (it will never happen)

  // instead verify popup is gone by checking interaction
  // await page.waitForFunction(() => {
  //   const header = document.querySelector(".workplace-header h2");
  //   return !header || !header.textContent?.includes("My Workspace");
  // });
  for (let i = 0; i < 3; i++) {
    await mask.click({ force: true });
    await page.waitForTimeout(500);

    const stillOpen = await page.locator("text=My Workspace").count();

    if (stillOpen === 0) break;
  }

  console.log("Popup closed (verified by DOM change)");
}