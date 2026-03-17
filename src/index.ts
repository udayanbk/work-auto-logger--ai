import { launchBrowser } from "./browser/BrowserManager";
import { config } from "./config/config";
import { captureSession, waitForDashboard } from "./modules/SessionTracker";
import { openWorklogForm } from "./modules/WorklogService";

(async () => {
  const { browser, context, page, storageExists } = await launchBrowser();

  try {
    if (!storageExists) {
      console.log("No session found. Please login manually...");

      await page.goto(config.baseUrl, {
        waitUntil: "domcontentloaded"
      });


      // wait properly for login completion
      await waitForDashboard(page);

      await context.storageState({ path: "storage.json" });

      console.log("Session saved. Restarting...");
      process.exit(0);
    }

    const session = await captureSession(page);

    console.log("Session:", session);

    const result = await openWorklogForm(page);

    console.log("Worklog status:", result);

  } catch (err) {
    console.error(err);
  }
})();