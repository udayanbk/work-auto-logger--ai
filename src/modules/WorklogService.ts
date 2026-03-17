import { Page } from "playwright";

function formatToday() {
  const now = new Date();

  const day = now.getDate();
  const month = now.toLocaleString("en-GB", { month: "short" });
  const year = now.getFullYear();

  return `${day} ${month} ${year}`;
}

export async function openWorklogForm(page: Page) {
  console.log("Navigating to myschedule...");

  // SPA navigation
  await page.evaluate(() => {
    window.location.hash = "#/myschedule";
  });

  // wait for scheduler UI
  await page.waitForSelector(".dhx_cal_date", { timeout: 60000 });

  // Step 1: Ensure Day tab is active
  const isDayActive = await page
    .locator('[name="day_tab"].active')
    .isVisible()
    .catch(() => false);

  if (!isDayActive) {
    console.log("Switching to Day tab...");

    await page.locator('[name="day_tab"]').click();

    await page.waitForSelector('[name="day_tab"].active', {
      timeout: 10000
    });
  }

  // Step 2: Validate today's date
  const dateText = await page.locator(".dhx_cal_date").innerText();
  const today = formatToday();

  console.log("UI Date:", dateText);
  console.log("Today:", today);

  if (!dateText.includes(today)) {
    throw new Error("Scheduler is not on today's date");
  }

  // Step 3: Check if logs already exist (CORRECT WAY)

  // wait for scheduler events to render
  await page.waitForTimeout(2000); // small buffer for slow UI

  const todayColumn = page.locator(".dhx_scale_holder_now").first();

  await todayColumn.waitFor({ timeout: 15000 });

  // count events inside TODAY column only
  const events = await todayColumn.locator(".dhx_cal_event").count();

  console.log("Event count (today):", events);

  if (events > 0) {
    console.log("Logs already exist. Reading logs...");

    const titles = await todayColumn.locator(".dhx_title").all();

    for (const t of titles) {
      const text = await t.innerText();
      console.log("Existing log:", text);
    }

    return { alreadyFilled: true };
  }
}