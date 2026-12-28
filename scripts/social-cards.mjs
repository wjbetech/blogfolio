import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

// Render the actual homepage artwork and fonts locally. Commit the stills so
// unfurling a URL never needs Chromium, a running worker, or an image API.
const cards = [
  ["home", "welcome", "William East", "Web developer & Korean–English translator"],
  ["work", "ulduar", "Work", "Engineering, teaching & translation"],
  ["projects", "jungle", "Projects", "Web apps, interactive maps & games"],
  ["writing", "sunwell", "Writing", "Software, language & life in Seoul"],
  ["language-services", "welcome", "Language services", "Korean–English translation & editing"],
  ["contact", "flax", "Get in touch", "Development & translation enquiries"],
  ["astutr", "lich", "ASTUTR", "Engineering for clinics in Seoul"]
];

const origin = `http://127.0.0.1:${Number(process.argv[2] ?? 3000)}`;
const viewport = { width: 1200, height: 630 };
await mkdir("public/images/social", { recursive: true });
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL });
try {
  const page = await browser.newPage({ viewport, reducedMotion: "reduce" });
  await page.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  // Use the synchronous fallback renderer, so a frame is ready as soon as
  // the canvases have their backing buffers. No animation or timing sleeps.
  await page.addInitScript(() => { window.OffscreenCanvas = undefined; });
  await page.goto(origin);
  const hero = page.locator('section[aria-labelledby="home-introduction"]');
  await hero.locator("canvas").first().waitFor();
  await hero.evaluate(section => {
    section.style.cssText = "position:fixed;inset:0;min-height:0;padding:0;z-index:9999;background:var(--bg-100)";
    const scene = section.querySelector('[aria-hidden="true"]');
    scene.style.maskImage = "none";
    for (const child of section.children) {
      if (child !== scene) child.style.display = "none";
    }
    const copy = document.createElement("div");
    copy.id = "card";
    copy.style.cssText = "position:absolute;inset:68px 0 auto;text-align:center;color:var(--headline)";
    copy.innerHTML = `
      <div style="font:600 21px var(--font-sans);letter-spacing:.17em;text-transform:uppercase"></div>
      <div style="font:600 112px/1.08 var(--font-display-family);letter-spacing:-.065em;margin:24px auto 16px;white-space:nowrap;width:max-content"></div>
      <div style="font:500 30px var(--font-sans);letter-spacing:-.025em"></div>`;
    section.append(copy);
  });
  await page.waitForFunction(() => {
    const layers = document.querySelectorAll('section[aria-labelledby="home-introduction"] canvas');
    return layers.length === 4 && layers[2].width === innerWidth && layers[2].height === innerHeight;
  });
  for (const [slug, theme, title, subtitle] of cards) {
    await page.evaluate(async ({ slug, theme, title, subtitle }) => {
      document.documentElement.dataset.theme = theme;
      const [byline, heading, caption] = document.querySelector("#card").children;
      byline.textContent = slug === "home" ? "Seoul, South Korea" : "William East";
      heading.textContent = title;
      caption.textContent = subtitle;
      heading.style.fontSize = "112px";
      await document.fonts.ready;
      if (heading.offsetWidth > 828) heading.style.fontSize = Math.floor(112 * 828 / heading.offsetWidth) + "px";
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }, { slug, theme, title, subtitle });
    const path = `public/images/social/${slug}.jpg`;
    await hero.screenshot({ path, quality: 94 });
    console.log(path);
  }
} finally {
  await browser.close();
}
