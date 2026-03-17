import { chromium } from "playwright";
import fs from "fs";

export async function launchBrowser() {
  const browser = await chromium.launch({
    headless: false,
    args: ["--start-maximized"]
  });

  const storageExists = fs.existsSync("storage.json");

  const context = await browser.newContext({
    ...(storageExists ? { storageState: "storage.json" } : {}),
    viewport: null
  });

  const page = await context.newPage();

  return { browser, context, page, storageExists };
}