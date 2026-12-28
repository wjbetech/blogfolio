import assert from "node:assert/strict";
import { chromium } from "playwright";

// Short, cold-load lab checks. Keep production field metrics separate.
const origin = `http://127.0.0.1:${Number(process.argv[2] ?? 3100)}`;
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL });
try {
  for (const width of [390, 1366]) {
    const page = await browser.newPage({ viewport: { width, height: 820 } });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    await page.addInitScript(() => {
      window.metrics = { shift: 0, largestPaintMs: 0 };
      new PerformanceObserver(list => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) window.metrics.shift += entry.value;
        }
      }).observe({ type: "layout-shift", buffered: true });
      new PerformanceObserver(list => {
        window.metrics.largestPaintMs = Math.round(list.getEntries().at(-1).startTime);
      }).observe({ type: "largest-contentful-paint", buffered: true });
    });
    await page.goto(origin);
    await page.waitForFunction(() => document.querySelectorAll("main canvas").length === 4);
    await page.evaluate(() => document.fonts.ready);
    // Include shifts from the initial worker frame and late route prefetches.
    await page.waitForTimeout(1500);
    const result = await page.evaluate(() => {
      const requests = performance.getEntriesByType("resource");
      return {
        ...window.metrics,
        fetches: requests.filter(r => r.initiatorType === "fetch").length,
        overflow: document.documentElement.scrollWidth > innerWidth
      };
    });
    console.log(width, result);
    assert.ok(result.shift < 0.1, `Layout shift at ${width}px`);
    assert.ok(!result.overflow, `Horizontal overflow at ${width}px`);
    await page.getByRole("button", { name: "Pause animation" }).click();
    await page.getByRole("button", { name: "Play animation" }).click();
    if (width < 768) await page.getByRole("button", { name: "Open site navigation" }).click();
    const work = page.getByRole("navigation", { name: "Primary navigation" }).getByRole("link", { name: "Work" });
    await work.focus();
    await work.press("Enter");
    await page.waitForURL(origin + "/work");
    await page.getByRole("heading", { name: "Work", exact: true }).waitFor();
    assert.deepEqual(errors, [], `Unexpected browser errors at ${width}px`);
    await page.close();
  }
} finally {
  await browser.close();
}
