import { Page } from "playwright";

export async function handleLogin(page: Page) {
  const isLoginPage = page.url().includes("/login");

  if (!isLoginPage) return;

  console.log("Login page detected. Filling username...");

  await page.waitForSelector("#login_email", { timeout: 30000 });

  await page.fill("#login_email", "udayan.kamble");

  await page.selectOption("select[name='subdomain']", {
    value: "@neosoftmail.com"
  });

  console.log("Waiting for manual PIN entry...");

  // wait until redirected to home after login
  await page.waitForURL("**/home", { timeout: 180000 });

  console.log("Login successful");
}