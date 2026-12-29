// @ts-check
// Browser and build checks for the multi-page portfolio site. `npm test`
// builds first, then serves dist/ on a free local port and drives local Chrome
// through playwright-core. Hosted media requests are blocked so checks run
// offline and exercise the site's own layout, keyboard, contrast and behaviour.

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { findChrome } from "../scripts/lib/chrome.mjs";
import { serveDir } from "../scripts/lib/static.mjs";

const DIST = fileURLToPath(new URL("../dist", import.meta.url));
const ASSETS_DIR = fileURLToPath(new URL("../src/assets", import.meta.url));
const PUBLIC_DIR = fileURLToPath(new URL("../public", import.meta.url));
const RESUME_MARKETING_PDF = fileURLToPath(new URL("../public/resume/Lu-Longteng-Resume.pdf", import.meta.url));
const RESUME_PROGRAMMES_PDF = fileURLToPath(
  new URL("../public/resume/Lu-Longteng-Resume-Programmes.pdf", import.meta.url),
);
const ALL_PAGES = ["/", "/programmes", "/video", "/ai-projects", "/resume"];

// Checked via base64 so the removed personal name does not appear in source.
const REMOVED_NAME_RX = new RegExp(
  `${Buffer.from("dGhlb2Rvcmlj", "base64").toString("utf8")}|${Buffer.from("Y2hldw==", "base64").toString("utf8")}`,
  "i",
);

// General Singapore phone number shape (local 8-digit starting with 6/8/9,
// or +65 prefix) so no real phone number appears in this public repository.
const SG_PHONE_RX = /(?<!\d)(?:\+65[\s-]?)?[689]\d{3}[\s-]?\d{4}(?!\d)|\+65\b/;

/** @type {{ port: number, close: () => Promise<void> }} */
let server;
/** @type {import("playwright-core").Browser} */
let browser;

before(async () => {
  server = await serveDir(path.resolve(DIST));
  browser = await chromium.launch({ executablePath: findChrome() });
});

after(async () => {
  await browser?.close();
  await server?.close();
});

/**
 * @param {{ reducedMotion?: "reduce" | "no-preference", width?: number, height?: number, touch?: boolean, path?: string, javaScriptEnabled?: boolean }} [opts]
 */
async function openPage(opts = {}) {
  const context = await browser.newContext({
    viewport: { width: opts.width ?? 1440, height: opts.height ?? 900 },
    reducedMotion: opts.reducedMotion ?? "no-preference",
    hasTouch: opts.touch ?? false,
    isMobile: opts.touch ?? false,
    javaScriptEnabled: opts.javaScriptEnabled ?? true,
  });
  await context.route(/blob\.vercel-storage\.com/, (route) => route.abort());
  const page = await context.newPage();
  await page.goto(`http://127.0.0.1:${server.port}${opts.path ?? "/"}`);
  return { context, page };
}

/** @param {import("playwright-core").Page} page */
const videoDialog = (page) =>
  page.evaluate(() => {
    const dialog = /** @type {HTMLDialogElement} */ (document.querySelector("[data-video-modal]"));
    return { open: dialog.open, title: dialog.querySelector("[data-video-title]")?.textContent ?? "" };
  });

describe("home hero, selected work, doors and recommendation", () => {
  test("first screen shows portrait, headline, two buttons and top of Selected work on 1440x900", async () => {
    const { context, page } = await openPage({ width: 1440, height: 900 });
    try {
      assert.equal(
        (await page.locator(".hero__claim").innerText()).trim(),
        "I run programmes, make the videos, and build tools for the repetitive parts.",
      );
      assert.equal(
        (await page.locator(".hero__sub").innerText()).trim(),
        "Programme Executive at Tax Academy in Singapore. I coordinate events from planning to delivery, and make the posts, emails and videos that promote them.",
      );
      assert.equal(await page.locator("canvas").count(), 0, "no code-symbol hands canvas");
      assert.equal(await page.locator("[data-strip]").count(), 0, "no moving word strip");
      assert.equal(await page.locator("[data-terminal]").count(), 0, "no terminal");
      assert.equal(await page.locator(".brand__mark").count(), 0, "no bracket logo");

      const heroButtons = await page.$$eval(".hero__actions a", (els) =>
        els.map((el) => ({ text: el.textContent?.trim(), href: el.getAttribute("href") })),
      );
      assert.deepEqual(heroButtons, [
        { text: "Selected work", href: "#selected-work" },
        { text: "Resume", href: "/resume" },
      ]);

      // Colour portrait is visible on the right of the desktop hero and Selected work starts above the fold.
      const layout = await page.evaluate(() => {
        const intro = /** @type {HTMLElement} */ (document.querySelector(".hero__intro")).getBoundingClientRect();
        const photo = /** @type {HTMLElement} */ (document.querySelector(".hero__portrait--desktop")).getBoundingClientRect();
        const selected = /** @type {HTMLElement} */ (document.querySelector("#selected-work")).getBoundingClientRect();
        const firstCard = /** @type {HTMLElement} */ (document.querySelector("#selected-work .fcard")).getBoundingClientRect();
        return {
          photoRightOfIntro: photo.left >= intro.right - 2,
          photoWidth: photo.width,
          selectedTop: selected.top,
          firstCardTop: firstCard.top,
        };
      });
      assert.ok(layout.photoRightOfIntro && layout.photoWidth >= 200, "desktop colour portrait sits on the right");
      assert.ok(layout.selectedTop < 900, `Selected work starts at ${layout.selectedTop}px (must show on 1440x900)`);
      assert.ok(layout.firstCardTop < 900, `Selected work cards start at ${layout.firstCardTop}px (must peek on 1440x900)`);

      // Selected work shows the three specified pieces in order.
      const featuredTitles = await page.$$eval(".fcard__title", (els) => els.map((el) => el.textContent?.trim()));
      assert.deepEqual(featuredTitles, [
        "Claude for Tax Professionals",
        "International Tax Law and Policy",
        "EcoBuddy",
      ]);

      // Clicking the lead film opens the video modal and Escape returns focus cleanly.
      await page.click('#selected-work [data-video-open="claude-for-tax-professionals"]');
      assert.deepEqual(await videoDialog(page), { open: true, title: "Claude for Tax Professionals" });
      await page.keyboard.press("Escape");
      assert.equal((await videoDialog(page)).open, false);

      // Directly below Selected work: three plain cards with no timecodes and no track codes.
      const doors = await page.$$eval(".door", (els) =>
        els.map((el) => ({
          href: el.getAttribute("href"),
          name: el.querySelector(".door__name")?.textContent?.trim(),
        })),
      );
      assert.deepEqual(doors, [
        { href: "/programmes", name: "Programmes" },
        { href: "/video", name: "Video" },
        { href: "/ai-projects", name: "AI projects" },
      ]);
      assert.equal(await page.locator(".timeline__ruler").count(), 0, "no timeline timecodes");

      // Recommendation section on Home has exact factual copy and no signature block.
      const recHeading = (await page.locator("#recommendation h2").innerText()).trim();
      const recText = (await page.locator("#recommendation .rec__text").innerText()).trim();
      assert.equal(recHeading, "Recommendation");
      assert.equal(
        recText,
        "Written recommendation from the CEO of Intellect (18 August 2025), following 15 months as Clinic Associate. Full letter available on request.",
      );
      assert.equal(await page.locator(".proof__author").count(), 0, "no signature line");
    } finally {
      await context.close();
    }
  });

  test("on 390px phones the colour portrait sits small beside the name", async () => {
    const { context, page } = await openPage({ width: 390, height: 844, touch: true });
    try {
      const box = await page.evaluate(() => {
        const name = /** @type {HTMLElement} */ (document.querySelector(".hero__name")).getBoundingClientRect();
        const photo = /** @type {HTMLElement} */ (document.querySelector(".hero__portrait--phone")).getBoundingClientRect();
        return { name, photo };
      });
      assert.ok(box.photo.width >= 60 && box.photo.width <= 110, `phone portrait width is ${box.photo.width}px`);
      assert.ok(box.photo.left >= box.name.right - 4, "portrait sits beside the name on phones");
      assert.ok(Math.abs(box.photo.top - box.name.top) < 40, "portrait aligns with the name row on phones");
    } finally {
      await context.close();
    }
  });

  test("reduced motion dialog locks page scrolling without smooth scroll", async () => {
    const { context, page } = await openPage({ reducedMotion: "reduce" });
    try {
      await page.click('#selected-work [data-video-open="claude-for-tax-professionals"]');
      await page.waitForFunction(() => /** @type {HTMLDialogElement} */ (document.querySelector("[data-video-modal]")).open);
      const locked = await page.evaluate(() => ({
        lenis: document.documentElement.classList.contains("lenis"),
        overflow: getComputedStyle(document.documentElement).overflowY,
      }));
      assert.equal(locked.lenis, false, "smooth scroll is off under reduced motion");
      assert.ok(["hidden", "clip"].includes(locked.overflow), `page overflow is ${locked.overflow}`);
      await page.keyboard.press("Escape");
    } finally {
      await context.close();
    }
  });
});

describe("navigation, legacy links and first-paint visibility", () => {
  test("plain name logo, no T1/T2/T3 labels, and email + resume one click away on every page", async () => {
    for (const route of ALL_PAGES) {
      for (const [width, touch] of /** @type {const} */ ([
        [1440, false],
        [390, true],
      ])) {
        const { context, page } = await openPage({ path: route, width, height: 844, touch });
        try {
          const check = await page.evaluate(() => {
            const brand = /** @type {HTMLElement | null} */ (document.querySelector(".header .brand"));
            const email = /** @type {HTMLElement | null} */ (document.querySelector('.header a[href^="mailto:"]'));
            const resume = /** @type {HTMLElement | null} */ (document.querySelector('.header a[href="/resume"]'));
            const headerText = document.querySelector(".header")?.textContent ?? "";
            const rect = (/** @type {HTMLElement | null} */ el) => (el ? el.getBoundingClientRect() : null);
            return {
              brandText: brand?.textContent?.trim() ?? "",
              email: rect(email),
              resume: rect(resume),
              hasBracket: headerText.includes("{L}"),
              hasTrackCode: /\bT[123]\b/.test(headerText),
            };
          });
          assert.match(check.brandText, /^Lu Longteng/);
          assert.equal(check.hasBracket, false, `${route} header has no bracket logo`);
          assert.equal(check.hasTrackCode, false, `${route} header has no T1/T2/T3 label`);
          assert.ok(check.email && check.email.width > 20 && check.email.height > 20, `${route} at ${width}px has Email`);
          assert.ok(check.resume && check.resume.width > 20 && check.resume.height > 20, `${route} at ${width}px has Resume`);
          if (touch) {
            assert.ok(check.email.height >= 43.5, `${route} Email touch target is ${check.email.height}px`);
            assert.ok(check.resume.height >= 43.5, `${route} Resume touch target is ${check.resume.height}px`);
          }
        } finally {
          await context.close();
        }
      }
    }
  });

  test("first item under the page heading is immediately visible on load (no blank space)", async () => {
    const firstSelectors = [
      ["/", "#selected-work .fcard"],
      ["/programmes", "#about .about__lead"],
      ["/video", "#videos .vcard"],
      ["/ai-projects", "#ecobuddy .case"],
      ["/resume", "#panel-programmes .cv__head"],
    ];
    for (const [route, selector] of firstSelectors) {
      for (const [width, height, touch] of /** @type {const} */ ([
        [1440, 900, false],
        [390, 844, true],
      ])) {
        const { context, page } = await openPage({ path: route, width, height, touch });
        try {
          const state = await page.evaluate((sel) => {
            const el = /** @type {HTMLElement | null} */ (document.querySelector(sel));
            if (!el) return null;
            const rect = el.getBoundingClientRect();
            const style = getComputedStyle(el);
            return { top: rect.top, height: rect.height, opacity: Number(style.opacity), display: style.display };
          }, selector);
          assert.ok(state, `${route} at ${width}px missing ${selector}`);
          assert.notEqual(state.display, "none", `${route} at ${width}px ${selector} is displayed`);
          assert.ok(state.opacity >= 0.99, `${route} at ${width}px ${selector} opacity is ${state.opacity} (must be visible on load)`);
          assert.ok(state.top < height, `${route} at ${width}px ${selector} starts at ${Math.round(state.top)}px (must appear without scrolling)`);
        } finally {
          await context.close();
        }
      }
    }
  });

  test("every legacy single-page section link lands on the right page and section", async () => {
    const cases = [
      ["/#about", "/programmes", "#about"],
      ["/#what", "/programmes", "#what"],
      ["/#experience", "/programmes", "#experience"],
      ["/#videos", "/video", "#videos"],
      ["/#process", "/video", "#process"],
      ["/#builds", "/ai-projects", "#builds"],
      ["/#toolbox", "/ai-projects", "#builds"],
      ["/#learning", "/ai-projects", "#builds"],
      ["/#contact", "/", "#contact"],
    ];
    for (const [legacy, expectedPath, expectedHash] of cases) {
      const { context, page } = await openPage({ path: legacy });
      try {
        await page.waitForFunction(
          ([wantPath, wantHash]) => {
            const p = location.pathname.replace(/\/$/, "") || "/";
            return p === wantPath && location.hash === wantHash && Boolean(document.querySelector(wantHash));
          },
          [expectedPath, expectedHash],
        );
      } finally {
        await context.close();
      }
    }
  });

  test("every legacy section link lands with its heading clear of the sticky header on desktop, tablet and phone", async () => {
    const legacy = ["/#about", "/#what", "/#experience", "/#videos", "/#process", "/#builds"];
    for (const width of [1440, 768, 390]) {
      for (const link of legacy) {
        const { context, page } = await openPage({ path: link, width, height: 900, touch: width < 600 });
        try {
          await page.waitForFunction(() => location.pathname !== "/" && Boolean(location.hash));
          // Let the browser's own anchor scroll and any smooth scroll settle.
          let last = -1;
          for (let i = 0; i < 20; i += 1) {
            const y = await page.evaluate(() => Math.round(window.scrollY));
            if (y === last && i > 2) break;
            last = y;
            await page.waitForTimeout(150);
          }
          const clearance = await page.evaluate(() => {
            const target = document.querySelector(location.hash);
            const labelledBy = target?.getAttribute("aria-labelledby");
            const heading = (labelledBy && document.getElementById(labelledBy)) || target?.querySelector("h1, h2");
            const header = document.querySelector("[data-header]");
            if (!heading || !header) return null;
            return { heading: heading.getBoundingClientRect().top, header: header.getBoundingClientRect().bottom };
          });
          assert.ok(clearance, `${link} @${width}: found heading and header`);
          // 1px of tolerance: most sections land flush with the header edge on
          // tablets, and sub-pixel layout can put the line box a fraction above it.
          assert.ok(
            clearance.heading >= clearance.header - 1,
            `${link} @${width}px: heading top ${clearance.heading}px is under the sticky header (bottom ${clearance.header}px)`,
          );
        } finally {
          await context.close();
        }
      }
    }
  });

  test("a legacy section link opened while already on Home still redirects", async () => {
    const { context, page } = await openPage({ path: "/" });
    try {
      await page.evaluate(() => {
        location.hash = "#videos";
      });
      await page.waitForFunction(() => location.pathname === "/video" && location.hash === "#videos");
    } finally {
      await context.close();
    }
  });
});

describe("Programmes, Video, AI projects and Resumes", () => {
  test("Programmes moves Print up, tells the International Tax Law and Policy story, downloads programmes PDF and omits big 10 and Recommendation", async () => {
    const { context, page } = await openPage({ path: "/programmes" });
    try {
      const order = await page.evaluate(() => {
        const topOf = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id)).getBoundingClientRect().top;
        return {
          about: topOf("about"),
          what: topOf("what"),
          print: topOf("print"),
          story: topOf("intl-tax-story"),
          experience: topOf("experience"),
        };
      });
      assert.ok(order.about < order.what && order.what < order.print && order.print < order.story && order.story < order.experience);
      assert.equal(await page.locator("#recommendation").count(), 0, "Recommendation shows on Home only");
      assert.equal(await page.locator(".exp__stats").count(), 0, "big 10 highlight number removed");

      // Programmes downloads the programmes resume PDF.
      const downloadHrefs = await page.$$eval('a[download][href*="/resume/"]', (els) =>
        els.map((el) => el.getAttribute("href")),
      );
      assert.ok(downloadHrefs.length >= 2);
      for (const href of downloadHrefs) {
        assert.equal(href, "/resume/Lu-Longteng-Resume-Programmes.pdf");
      }

      // Updated wording in Experience.
      const expText = await page.locator("#experience").innerText();
      assert.match(expText, /Plan, coordinate and help deliver tax programmes and events, 10 so far\./);
      assert.match(expText, /Reduced a typical video edit from about three days to one, using AI-assisted captions, motion graphics and review\./);
      assert.match(expText, /Handled client enquiries and intake for 15 months, matching over 500 people with suitable therapists\./);

      // International Tax Law and Policy story headings & facts.
      const storyHeadings = await page.$$eval("#intl-tax-story .story__label", (els) => els.map((el) => el.textContent?.trim()));
      assert.deepEqual(storyHeadings, ["The programme", "My part", "What I made", "What happened"]);
      const storyText = await page.locator("#intl-tax-story").innerText();
      assert.match(storyText, /20 to 22 July 2026/);
      assert.match(storyText, /publicity, not the event days/);
      assert.match(storyText, /66 reactions and 10 reposts/);

      // Clicking "Open countdown poster" in the story opens the existing poster lightbox.
      await page.click('#intl-tax-story [data-publicity-open="intl-tax-countdown"]');
      await page.waitForFunction(() => /** @type {HTMLDialogElement} */ (document.querySelector("[data-publicity-modal]")).open);
      await page.keyboard.press("Escape");

      // Print frames match height cleanly on desktop.
      const heights = await page.$$eval(".pcard__frame", (els) => els.map((el) => el.getBoundingClientRect().height));
      assert.equal(heights.length, 2);
      assert.ok(Math.abs(heights[0] - heights[1]) <= 2, `print frame heights are ${heights.map(Math.round)}`);
    } finally {
      await context.close();
    }

    // Dense 2:1 mailer opens at reading scale (>= 900px wide) on phones.
    const phone = await openPage({ path: "/programmes", width: 390, height: 844, touch: true });
    try {
      await phone.page.click('[data-publicity-open="boards-blindspot-mailer"]');
      await phone.page.waitForFunction(() => /** @type {HTMLDialogElement} */ (document.querySelector("[data-publicity-modal]")).open);
      const imgWidth = await phone.page.evaluate(() =>
        /** @type {HTMLImageElement} */ (document.querySelector("[data-publicity-modal-img]")).getBoundingClientRect().width,
      );
      assert.ok(imgWidth >= 900, `phone lightbox image width is ${imgWidth}px`);
    } finally {
      await phone.context.close();
    }
  });

  test("Video page has 6 selected films, 8 more films, podcast section, 2 case studies, phone Read more, and clean grids", async () => {
    const { context, page } = await openPage({ path: "/video" });
    try {
      const intro = (await page.locator(".videos__intro").innerText()).trim();
      assert.match(intro, /^Event recaps, a study trip, a programme promo and a mascot film\./);
      assert.doesNotMatch(intro, /Most of my day-job output is video/i);

      const videoTitles = await page.$$eval("#videos .vcard__title", (els) => els.map((el) => el.textContent?.trim()));
      assert.deepEqual(videoTitles, [
        "20th Anniversary Dinner Reception Recap",
        "Claude for Tax Professionals",
        "Tax is Networking",
        "China trip recap",
        "Advanced Tax Programme Promo",
        "Bear to Munich",
      ]);

      // Posters only on load: check before hovering/clicking any film.
      const loadedVideos = await page.evaluate(() =>
        [...document.querySelectorAll("main video")].filter((v) => v.hasAttribute("src")).length,
      );
      assert.equal(loadedVideos, 0, "no videos load eagerly before interaction");

      // Clicking the lead film opens the video modal cleanly.
      await page.click('[data-video-open="anniversary-recap"]');
      assert.deepEqual(await videoDialog(page), { open: true, title: "20th Anniversary Dinner Reception Recap" });
      await page.keyboard.press("Escape");

      // More films section has all 4 plain headings and 9 compact cards.
      const groupHeadings = await page.$$eval("#more-films .mf-group__heading", (els) => els.map((el) => el.textContent?.trim()));
      assert.deepEqual(groupHeadings, [
        "Event recaps",
        "Programme promos",
        "Interviews and tributes",
        "Mascot films",
      ]);
      const moreTitles = await page.$$eval("#more-films .mcard__title", (els) => els.map((el) => el.textContent?.trim()));
      assert.deepEqual(moreTitles, [
        "TA x SCCIOB MOU Signing",
        "IIVT Early Bird Promo",
        "Wenz UHNWI Masterclass Promo",
        "STARI Conference: Vincent Ooi Promo",
        "David Rosenbloom Masterclass Promo",
        "Income Tax E-Filing Street Interview",
        "Farewell Tribute",
        "TA Bear to Amsterdam (During the Trip)",
        "TA Bears to the conference",
      ]);

      // Podcast section preserves old #case-podcast-room anchor, 3 stills, and 8 episode cards.
      assert.equal(await page.locator("#podcast").count(), 1);
      assert.equal(await page.locator("#case-podcast-room").count(), 1);
      assert.equal(await page.locator("#podcast .ep-card").count(), 8);
      const epGuests = await page.$$eval("#podcast .ep-card__guest", (els) => els.map((el) => el.textContent?.trim()));
      assert.deepEqual(epGuests, [
        "Vincent Ooi",
        "Prof. Dr. Wolfgang Schön",
        "Prof. Dr. Pasquale Pistone",
        "Mr Ignacio Gepp",
        "Danny Septriadi",
        "Associate Professor Darren Koh",
        "Professor Rita de la Feria",
        "Professor David Rosenbloom",
      ]);
      const tops = await page.$$eval("#case-podcast-room .podcast-story__still-btn", (els) =>
        els.map((el) => Math.round(el.getBoundingClientRect().top)),
      );
      assert.equal(tops.length, 3);
      assert.ok(Math.abs(tops[0] - tops[1]) <= 2 && Math.abs(tops[1] - tops[2]) <= 2);

      // Jump link near the top links to #podcast.
      assert.equal(await page.locator('.track-hero__jumps a[href="#podcast"]').count(), 1);

      // Case studies show Claude and China trip (podcast room merged into #podcast).
      const cases = await page.$$eval("#case-studies .case__title", (els) => els.map((el) => el.textContent?.trim()));
      assert.deepEqual(cases, [
        "Claude for Tax Professionals",
        "China trip recap",
      ]);

      assert.equal(await page.locator(".step").count(), 6);
      const broken = await page.evaluate(() =>
        [...document.querySelectorAll(".step__keep")].filter((el) => el.getClientRects().length > 1).length,
      );
      assert.equal(broken, 0);
    } finally {
      await context.close();
    }

    // Selected videos fill tidy rows with no gap or orphan at 1440, 1024 and 390,
    // and landscape films keep their native 16:9 shape.
    for (const width of [1440, 1024, 390]) {
      const vp = await openPage({ path: "/video", width, height: 900, touch: width <= 640 });
      try {
        const layout = await vp.page.evaluate(() => {
          const grid = /** @type {HTMLElement} */ (document.querySelector(".vgrid")).getBoundingClientRect();
          const cards = [...document.querySelectorAll(".vgrid > .vcard")].map((el) => {
            const r = el.getBoundingClientRect();
            return { left: r.left, right: r.right, top: /** @type {HTMLElement} */ (el).offsetTop };
          });
          const atpFrame = /** @type {HTMLElement} */ (document.querySelector('[data-video-open="atp-promo"] .vbtn__frame')).getBoundingClientRect();
          const rosenImg = /** @type {HTMLImageElement} */ (document.querySelector('[data-video-open="rosenbloom-promo"] .mcard__frame img'));
          return {
            grid: { left: grid.left, right: grid.right },
            cards,
            atpRatio: atpFrame.width / atpFrame.height,
            rosenRatio: rosenImg.naturalWidth && rosenImg.naturalHeight ? rosenImg.naturalWidth / rosenImg.naturalHeight : 16 / 9,
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
          };
        });
        assert.equal(layout.overflow, false, `no horizontal overflow at ${width}px`);
        assert.equal(layout.cards.length, 6);
        assert.ok(Math.abs(layout.atpRatio - 16 / 9) < 0.05, `atp-promo aspect ratio at ${width}px is ${layout.atpRatio.toFixed(2)}`);
        assert.ok(Math.abs(layout.rosenRatio - 16 / 9) < 0.05, `rosenbloom-promo aspect ratio at ${width}px is ${layout.rosenRatio.toFixed(2)}`);
        const rows = Map.groupBy(layout.cards, (c) => c.top);
        for (const row of rows.values()) {
          const left = Math.min(...row.map((c) => c.left));
          const right = Math.max(...row.map((c) => c.right));
          assert.ok(
            Math.abs(left - layout.grid.left) <= 2 && Math.abs(right - layout.grid.right) <= 2,
            `at ${width}px a row of ${row.length} leaves a gap`,
          );
        }
      } finally {
        await vp.context.close();
      }
    }

    // On a 390px phone, case studies collapse behind a working "Read more" button.
    const phone = await openPage({ path: "/video", width: 390, height: 844, touch: true });
    try {
      const firstBody = phone.page.locator("#case-claude-workshop [data-case-body]");
      const toggle = phone.page.locator("#case-claude-workshop [data-case-toggle]");
      assert.equal(await firstBody.isVisible(), false, "case study body starts collapsed on phones");
      assert.equal((await toggle.innerText()).trim(), "Read more");
      assert.equal(await toggle.getAttribute("aria-expanded"), "false");
      await toggle.click();
      assert.equal(await firstBody.isVisible(), true, "clicking Read more expands the case study");
      assert.equal((await toggle.innerText()).trim(), "Show less");
      assert.equal(await toggle.getAttribute("aria-expanded"), "true");
    } finally {
      await phone.context.close();
    }
  });

  test("AI projects has the new headline, EcoBuddy, live demo, 3 workflows and no Luxel, Toolbox or Learning log", async () => {
    const { context, page } = await openPage({ path: "/ai-projects" });
    try {
      assert.equal(
        (await page.locator("h1").innerText()).trim(),
        "An app, a live demo and the workflows behind my videos.",
      );
      assert.equal(await page.locator("#toolbox, #learning").count(), 0, "Toolbox and Learning log removed");
      assert.equal(await page.locator(".build").count(), 3, "three workflow cards without Luxel");

      const pageText = await page.locator("main").innerText();
      assert.doesNotMatch(pageText, /\bLuxel\b|Boot\.dev|\bFirstmate\b|This site was built that way/i);
      assert.match(pageText, /Runs on Infinitary/);
      assert.match(pageText, /Infinitary, an open-source desktop app built by Kun Chen/);
      assert.equal(
        await page.locator('#builds a[href="https://github.com/infinitary-labs/infinitary-apps"]').count(),
        1,
      );
      assert.match(pageText, /Reduced a typical video edit from about three days to one, using AI-assisted captions, motion graphics and review\./);

      // Live caption demo still recalculates and exports cleanly.
      await page.click('[data-demo-format="html"]');
      assert.match(await page.locator("[data-demo-output]").innerText(), /<span class="w" data-t=/);
      await page.fill("[data-demo-transcript]", "One short test line. Second clear beat here.");
      await page.waitForFunction(() => (document.querySelector("[data-demo-output]")?.textContent ?? "").includes("Second"));
      assert.equal(await page.locator(".tl-plate").count(), 2);
    } finally {
      await context.close();
    }
  });

  test("Resume page offers both resumes with keyboard, works without JS, omits GitHub, and puts photo beside name on phones", async () => {
    const { context, page } = await openPage({ path: "/resume" });
    try {
      // Default choice is Programmes and communications.
      const progTab = page.locator('[data-resume-tab="programmes"]');
      const mktTab = page.locator('[data-resume-tab="marketing"]');
      assert.equal(await progTab.getAttribute("aria-selected"), "true");
      assert.equal(await page.locator("[data-resume-download]").getAttribute("href"), "/resume/Lu-Longteng-Resume-Programmes.pdf");

      const progText = await page.locator("#panel-programmes").innerText();
      assert.match(progText, /Programmes, Events & Communications/);
      assert.match(progText, /Singapore Citizen/);
      assert.match(progText, /Portfolio and films:/);
      assert.match(progText, /Market each programme across LinkedIn, email \(EDMs\) and video\./);
      assert.match(progText, /Set up the podcast room and filmed 10 interviews, with 8 edited so far\./);
      assert.match(progText, /matching over 500 people with suitable therapists/);
      assert.match(progText, /20th anniversary event \(about 160 people\)/);
      assert.match(progText, /Volunteering/);
      assert.match(progText, /Volunteer Tutor, Club Rainbow, primary school children/);
      assert.match(progText, /Jun - Oct 2018/);
      assert.match(progText, /Organising Chairman, Willing Hearts, class community service/);
      assert.match(progText, /Jul 2018/);
      assert.match(progText, /Languages:\s*English and Chinese/);
      assert.doesNotMatch(progText, /github\.com/i);
      assert.doesNotMatch(progText, SG_PHONE_RX);
      assert.equal(await page.locator('#panel-programmes a[href*="github.com"]').count(), 0);

      // Volunteering sits straight after Project and before Skills on Programmes.
      const sectionOrder = await page.evaluate(() => {
        const topOf = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id)).getBoundingClientRect().top;
        return {
          projects: topOf("cv-projects-programmes"),
          volunteering: topOf("cv-volunteering-programmes"),
          skills: topOf("cv-skills-programmes"),
        };
      });
      assert.ok(
        sectionOrder.projects < sectionOrder.volunteering && sectionOrder.volunteering < sectionOrder.skills,
        "Volunteering sits between Project and Skills on Programmes resume",
      );

      // Keyboard ArrowRight switches to Marketing and content.
      await progTab.focus();
      await page.keyboard.press("ArrowRight");
      assert.equal(await mktTab.getAttribute("aria-selected"), "true");
      assert.equal(await page.locator("[data-resume-download]").getAttribute("href"), "/resume/Lu-Longteng-Resume.pdf");
      assert.equal(await page.locator("#panel-marketing").isVisible(), true);
      assert.equal(await page.locator("#panel-programmes").isVisible(), false);

      const mktText = await page.locator("#panel-marketing").innerText();
      assert.match(mktText, /Marketing, Content & Video/);
      assert.match(mktText, /Programme executive who markets events from first draft to finished video/);
      assert.match(mktText, /matching over 500 people with suitable therapists/);
      assert.match(mktText, /Languages:\s*English and Chinese/);
      assert.doesNotMatch(mktText, /20th anniversary event/i, "marketing resume omits anniversary event bullet");
      assert.doesNotMatch(mktText, /Volunteering|Volunteer Tutor|Club Rainbow|Willing Hearts/i, "marketing resume omits volunteering");
      assert.equal(await page.locator("#cv-volunteering-marketing").count(), 0, "marketing resume has no volunteering heading");
      assert.doesNotMatch(mktText, /github\.com/i);
    } finally {
      await context.close();
    }

    // Without JavaScript, both resumes remain visible and downloadable.
    const noJs = await openPage({ path: "/resume", javaScriptEnabled: false });
    try {
      assert.equal(await noJs.page.locator("#panel-programmes").isVisible(), true);
      assert.equal(await noJs.page.locator("#panel-marketing").isVisible(), true);
      assert.equal(await noJs.page.locator('a[href="/resume/Lu-Longteng-Resume-Programmes.pdf"]').count() >= 1, true);
      assert.equal(await noJs.page.locator('a[href="/resume/Lu-Longteng-Resume.pdf"]').count() >= 1, true);
    } finally {
      await noJs.context.close();
    }

    // On a 390px phone, the colour photo sits beside the name and contact links stay >= 44px tall.
    const phone = await openPage({ path: "/resume", width: 390, height: 844, touch: true });
    try {
      const layout = await phone.page.evaluate(() => {
        const name = /** @type {HTMLElement} */ (document.querySelector("#panel-programmes .cv__name")).getBoundingClientRect();
        const photo = /** @type {HTMLElement} */ (document.querySelector("#panel-programmes .cv__photo")).getBoundingClientRect();
        const links = [...document.querySelectorAll("#panel-programmes .cv__contact a")].map(
          (a) => a.getBoundingClientRect().height,
        );
        return { name, photo, links };
      });
      assert.ok(layout.photo.left >= layout.name.right - 4, "resume photo sits beside the name on phones");
      assert.ok(Math.abs(layout.photo.top - layout.name.top) < 40, "resume photo aligns with the name on phones");
      assert.ok(layout.links.length >= 3 && layout.links.every((h) => h >= 43.5), `contact link tap heights: ${layout.links}`);
    } finally {
      await phone.context.close();
    }
  });
});

describe("truthfulness, banned claims and both resume PDFs", () => {
  /** @param {string} dir @returns {string[]} */
  function htmlFiles(dir) {
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) return htmlFiles(full);
      return entry.name.endsWith(".html") ? [full] : [];
    });
  }

  test("phone-number guard catches Singapore numbers in local or +65 form without false positives", () => {
    for (const fake of ["+65 9123 4567", "+6581234567", "9123 4567", "8123-4567", "61234567"]) {
      assert.match(fake, SG_PHONE_RX, `guard must catch ${fake}`);
    }
    for (const safe of ["13,716 drop-off points", "2022 - 2025", "18 August 2025", "7468934375750057985"]) {
      assert.doesNotMatch(safe, SG_PHONE_RX, `guard must not flag ${safe}`);
    }
  });

  test("no built HTML contains em dashes, banned claims, outdated wording, bracket logo, phone number or removed name", () => {
    const banned = [
      /\u2014/,
      /70\s+videos/i,
      /100,000\+?\s+impressions/i,
      /about\s+50\s+of\s+my\s+videos/i,
      /google\s+analytics/i,
      /google\s+ads/i,
      /\brolecall\b/i,
      /bookbot/i,
      SG_PHONE_RX,
      /browser\s+bookmark/i,
      /protect\s+privacy/i,
      /\bluxel\b/i,
      /boot\.dev/i,
      /\bfirstmate\b/i,
      /helped\s+run\s+(?:and|or)\s+managed/i,
      /cut\s+a\s+typical\s+video\s+edit/i,
      /\bmarketer\b/i,
      /most\s+of\s+my\s+day-job\s+output\s+is\s+video/i,
      /\{L\}/,
      REMOVED_NAME_RX,
    ];
    for (const file of htmlFiles(DIST)) {
      const html = readFileSync(file, "utf8");
      for (const rx of banned) {
        assert.ok(!rx.test(html), `${path.relative(DIST, file)} matched banned pattern ${rx}`);
      }
    }
  });

  test("both public resume PDFs are one page, email-only, readable with pdftotext -raw and free of phone or removed name", () => {
    for (const [label, pdfPath, mustHave, mustNotHave] of /** @type {const} */ ([
      [
        "Programmes PDF",
        RESUME_PROGRAMMES_PDF,
        [
          "Programmes, Events & Communications",
          "Programme Executive",
          "Clinic Associate",
          "Tax Academy",
          "Singapore Citizen",
          "Plan, coordinate and help deliver tax programmes and events, 10 so far.",
          "over 500 people",
          "20th anniversary event",
          "three days to one",
          "EcoBuddy",
          "Volunteer Tutor",
          "Club Rainbow",
          "Languages",
          "English and Chinese",
        ],
        [/\bMarketer\b/i],
      ],
      [
        "Marketing PDF",
        RESUME_MARKETING_PDF,
        [
          "Marketing, Content & Video",
          "Programme Executive",
          "Clinic Associate",
          "Tax Academy",
          "Singapore Citizen",
          "66 reactions",
          "over 500 people",
          "three days to one",
          "EcoBuddy",
          "Languages",
          "English and Chinese",
        ],
        [/20th anniversary event/i, /\bMarketer\b/i, /Volunteer/i],
      ],
    ])) {
      const raw = execFileSync("pdftotext", ["-raw", pdfPath, "-"], { encoding: "utf8" });
      const flat = raw.replace(/\s+/g, " ");
      for (const phrase of mustHave) {
        assert.ok(flat.includes(phrase), `${label}: pdftotext -raw missing '${phrase}'`);
      }
      for (const rx of mustNotHave) {
        assert.ok(!rx.test(raw), `${label}: matched unexpected ${rx}`);
      }
      assert.ok(!SG_PHONE_RX.test(raw), `${label} has no phone number`);
      assert.ok(!/70 videos|100,000|Google|RoleCall|Boot\.dev|Luxel|\u2014/i.test(raw), `${label} has no banned claims`);
      assert.ok(!REMOVED_NAME_RX.test(raw), `${label} does not contain the removed CEO name`);

      const pdfBytes = readFileSync(pdfPath, "latin1");
      const pages = (pdfBytes.match(/\/Type\s*\/Page[^s]/g) ?? []).length;
      assert.equal(pages, 1, `${label} has ${pages} pages (expected 1)`);
    }
  });

  test("no image under src/assets or public contains GPS metadata", () => {
    /** @param {string} dir @returns {string[]} */
    const imageFiles = (dir) =>
      readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) return imageFiles(full);
        return /\.(jpe?g|png|webp|avif)$/i.test(entry.name) ? [full] : [];
      });

    /** @param {Buffer} tiff */
    const tiffHasGps = (tiff) => {
      if (tiff.length < 8) return false;
      const order = tiff.toString("ascii", 0, 2);
      if (order !== "II" && order !== "MM") return false;
      const le = order === "II";
      const u16 = (/** @type {number} */ o) => (le ? tiff.readUInt16LE(o) : tiff.readUInt16BE(o));
      const u32 = (/** @type {number} */ o) => (le ? tiff.readUInt32LE(o) : tiff.readUInt32BE(o));
      if (u16(2) !== 42) return false;
      const ifd0 = u32(4);
      if (ifd0 + 2 > tiff.length) return false;
      const count = u16(ifd0);
      for (let i = 0; i < count; i++) {
        const off = ifd0 + 2 + i * 12;
        if (off + 2 > tiff.length) break;
        if (u16(off) === 0x8825) return true;
      }
      return false;
    };

    /** @param {Buffer} buf */
    const hasGpsMetadata = (buf) => {
      if (buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xd8) {
        let i = 2;
        while (i + 4 <= buf.length && buf[i] === 0xff) {
          const marker = buf[i + 1];
          if (marker === 0xda || marker === 0xd9) break;
          const len = buf.readUInt16BE(i + 2);
          if (len < 2 || i + 2 + len > buf.length) break;
          if (marker === 0xe1 && buf.toString("ascii", i + 4, i + 10) === "Exif\0\0") {
            if (tiffHasGps(buf.subarray(i + 10, i + 2 + len))) return true;
          }
          i += 2 + len;
        }
      }
      if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
        let i = 8;
        while (i + 12 <= buf.length) {
          const len = buf.readUInt32BE(i);
          const type = buf.toString("ascii", i + 4, i + 8);
          if (type === "eXIf" && i + 8 + len <= buf.length && tiffHasGps(buf.subarray(i + 8, i + 8 + len))) return true;
          i += 12 + len;
        }
      }
      const latin = buf.toString("latin1");
      if (/exif:GPS(?:Latitude|Longitude|Altitude)/i.test(latin)) return true;
      return false;
    };

    const files = [...imageFiles(ASSETS_DIR), ...imageFiles(PUBLIC_DIR)];
    assert.ok(files.length >= 5, "found image assets to inspect");
    for (const file of files) {
      assert.equal(hasGpsMetadata(readFileSync(file)), false, `${file} contains GPS metadata`);
    }
  });
});

describe("responsive layout, typography, contrast and metadata", () => {
  for (const route of ALL_PAGES) {
    test(`no horizontal overflow and no readable text under 13px at 1440px and 390px: ${route}`, async () => {
      for (const [width, touch] of /** @type {const} */ ([
        [1440, false],
        [390, true],
      ])) {
        const { context, page } = await openPage({ path: route, width, height: 844, touch });
        try {
          await page.waitForTimeout(200);
          const check = await page.evaluate(() => {
            const wide = document.documentElement.scrollWidth - document.documentElement.clientWidth;
            const small = [];
            for (const el of document.querySelectorAll("body *")) {
              if (!(el instanceof HTMLElement)) continue;
              const own = [...el.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? "").trim());
              if (!own) continue;
              const rect = el.getBoundingClientRect();
              if (!rect.width || !rect.height || el.closest(".visually-hidden, script, style, [aria-hidden='true']")) continue;
              const size = parseFloat(getComputedStyle(el).fontSize);
              if (size < 13) small.push(`${el.className || el.tagName} ${size}px: ${el.textContent?.trim().slice(0, 30)}`);
            }
            return { wide, small };
          });
          assert.ok(check.wide <= 0, `${route} at ${width}px overflows by ${check.wide}px`);
          assert.deepEqual(check.small, [], `${route} at ${width}px has text < 13px`);
        } finally {
          await context.close();
        }
      }
    });
  }

  test("ink, muted, dim and blue text stay readable on every cream surface, with no amber left", async () => {
    const { context, page } = await openPage();
    try {
      const ratios = await page.evaluate(() => {
        /** @param {string} hex */
        const lum = (hex) => {
          const [r, g, b] = [1, 3, 5].map((i) => {
            const c = parseInt(hex.slice(i, i + 2), 16) / 255;
            return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * r + 0.7152 * g + 0.7152 * 0 + 0.0722 * b;
        };
        /** @param {string} fg @param {string} bg */
        const contrast = (fg, bg) => {
          const l1 = lum(fg);
          const l2 = lum(bg);
          return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        };
        const style = getComputedStyle(document.documentElement);
        const get = (/** @type {string} */ v) => style.getPropertyValue(v).trim();
        const bg = get("--bg");
        const raised = get("--bg-raised");
        const deep = get("--bg-deep");
        return {
          textOnBg: contrast(get("--text"), bg),
          mutedOnRaised: contrast(get("--muted"), raised),
          dimOnRaised: contrast(get("--dim"), raised),
          accentOnRaised: contrast(get("--accent"), raised),
          mutedOnDeep: contrast(get("--muted"), deep),
          dimOnBg: contrast(get("--dim"), bg),
          accentOnDeep: contrast(get("--accent"), deep),
          onAccent: contrast(get("--on-accent"), get("--accent")),
        };
      });
      assert.ok(ratios.textOnBg >= 12);
      assert.ok(ratios.mutedOnRaised >= 7);
      assert.ok(ratios.dimOnRaised >= 5);
      assert.ok(ratios.accentOnRaised >= 7);
      assert.ok(ratios.mutedOnDeep >= 6);
      assert.ok(ratios.dimOnBg >= 5);
      assert.ok(ratios.accentOnDeep >= 6);
      assert.ok(ratios.onAccent >= 7);
    } finally {
      await context.close();
    }

    const files = readdirSync(DIST, { recursive: true, encoding: "utf8" }).filter((f) => /\.(html|css|js|svg)$/.test(f));
    assert.ok(files.length > 5, "found built files to inspect");
    for (const file of files) {
      assert.doesNotMatch(readFileSync(path.join(DIST, file), "utf8"), /#ffb000|255, ?176, ?0|255 176 0/i, `${file} still uses amber`);
    }
  });

  test("every page stays noindex and has canonical metadata", async () => {
    for (const route of [...ALL_PAGES, "/404.html"]) {
      const { context, page } = await openPage({ path: route });
      try {
        const head = await page.evaluate(() => {
          const attr = (/** @type {string} */ selector, /** @type {string} */ name) =>
            document.head.querySelector(selector)?.getAttribute(name) ?? null;
          return {
            robots: attr('meta[name="robots"]', "content"),
            googlebot: attr('meta[name="googlebot"]', "content"),
            canonical: attr('link[rel="canonical"]', "href"),
            ogUrl: attr('meta[property="og:url"]', "content"),
          };
        });
        for (const value of [head.robots, head.googlebot]) {
          const tokens = (value ?? "").split(",").map((t) => t.trim());
          assert.ok(tokens.includes("noindex") && tokens.includes("nofollow"), `${route} says "${value}"`);
        }
        assert.equal(head.ogUrl, head.canonical);
      } finally {
        await context.close();
      }
    }
  });
});
