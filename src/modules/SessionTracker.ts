import { config } from "../config/config";
import { Page } from "playwright";
import { handleLogin } from "./AuthService";
import { ensureWorkspaceSelected } from "./WorkspaceService";

export async function waitForDashboard(page: Page) {
  console.log("Waiting for app to stabilize...");

  await Promise.race([
    page.waitForURL("**/home", { timeout: 60000 }),
    page.waitForURL("**/login", { timeout: 60000 }),
    page.waitForSelector(".sign-time", { timeout: 60000 })
  ]);

  // handle login if needed
  await handleLogin(page);

  // ensure we are on home or dashboard
  if (!page.url().includes("/home")) {
    await page.waitForURL("**/home", { timeout: 60000 });
  }

  console.log("Dashboard ready:", page.url());

  // ensure workspace selected before proceeding
  await ensureWorkspaceSelected(page);
}

export async function navigateToTimesheet(page: Page) {
  if (page.url().includes("/timesheet")) return;

  console.log("Navigating to timesheet...");

  for (let i = 0; i < 3; i++) {
    await page.evaluate((path) => {
      window.location.hash = path;
    }, config.paths.timesheet);

    try {
      await page.waitForSelector(".sign-time", { timeout: 10000 });
      console.log("Reached timesheet");
      return;
    } catch {
      console.log(`Retry navigation ${i + 1}`);
    }
  }

  throw new Error("Failed to navigate to timesheet");
}

export async function captureSession(page: Page) {
  await page.goto(config.baseUrl, {
    waitUntil: "commit",
    timeout: 60000
  });

  await page.waitForLoadState("domcontentloaded").catch(() => { });

  await waitForDashboard(page);

  await navigateToTimesheet(page);

  const blocks = await page.locator(".sign-time").all();

  let signInTime = "";
  let signOutTime = "";

  for (const block of blocks) {
    const label = await block.locator("b").innerText();
    const value = await block.locator("span").innerText();

    if (label.includes("Sign In")) signInTime = value;
    if (label.includes("SignOut")) signOutTime = value;
  }

  if (signOutTime === "N.A") {
    const now = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });
    signOutTime = now;
  }

  return { signInTime, signOutTime };
}