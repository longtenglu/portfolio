#!/usr/bin/env node
// @ts-check
// Renders the share card (1200x630) from the built home page, so link previews
// show the name, headline and portrait on cream rather than a bare link.
//
//   npm run build && npm run og:image
//
// Writes public/og.png (the source of truth, committed) and dist/og.png.

import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { findChrome } from "../lib/chrome.mjs";
import { serveDir } from "../lib/static.mjs";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const DIST = path.join(ROOT, "dist");
const OUT = path.join(ROOT, "public", "og.png");
const WIDTH = 1200;
const HEIGHT = 630;

if (!existsSync(path.join(DIST, "index.html"))) {
  console.error("dist/index.html is missing. Run npm run build first.");
  process.exit(1);
}

const server = await serveDir(DIST);
const browser = await chromium.launch({ executablePath: findChrome() });
try {
  const context = await browser.newContext({
    viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: 1,
  });
  await context.route(/blob\.vercel-storage\.com/, (route) => route.abort());
  const page = await context.newPage();
  await page.goto(`http://127.0.0.1:${server.port}/`, { waitUntil: "load" });
  await page.addStyleTag({
    content: `
      .header, .skip-link, .hero__actions, main > :not(.hero) {
        display: none !important;
      }
      .hero {
        min-height: ${HEIGHT}px !important;
        padding-block: 0 !important;
        display: flex !important;
        align-items: center !important;
      }
      .hero__grid {
        grid-template-columns: minmax(0, 1fr) 290px !important;
        gap: 56px !important;
      }
      .hero__name {
        font-size: 86px !important;
      }
      .hero__claim {
        font-size: 30px !important;
      }
      .hero__sub {
        font-size: 18px !important;
        margin-top: 18px !important;
      }
    `,
  });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);
  await page.screenshot({ path: OUT, type: "png" });
  if (existsSync(DIST)) copyFileSync(OUT, path.join(DIST, "og.png"));
} finally {
  await browser.close();
  await server.close();
}

mkdirSync(path.dirname(OUT), { recursive: true });
console.log(`Wrote ${path.relative(ROOT, OUT)} (${WIDTH}x${HEIGHT})`);
