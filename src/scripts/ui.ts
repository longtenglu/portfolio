// Small page behaviours: header state, phone menu, in-page links, scroll
// reveals, mobile case-study expanders, resume switcher, cursor dot and copy button.

import { lockScroll, scrollToTarget } from "./scroll";

export function initHeader() {
  const header = document.querySelector<HTMLElement>("[data-header]");
  if (!header) return;
  const sync = () => header.classList.toggle("is-scrolled", window.scrollY > 16);
  window.addEventListener("scroll", sync, { passive: true });
  sync();
}

const LEGACY_HASH_ROUTES: Record<string, string> = {
  "#about": "/programmes#about",
  "#what": "/programmes#what",
  "#experience": "/programmes#experience",
  "#videos": "/video#videos",
  "#process": "/video#process",
  "#builds": "/ai-projects#builds",
  "#toolbox": "/ai-projects#builds",
  "#learning": "/ai-projects#builds",
  "#proof": "#recommendation",
};

// Keep old single-page section links working from the home page.
export function initLegacyHashRedirect() {
  const check = () => {
    const path = location.pathname.replace(/\/$/, "") || "/";
    if (path !== "/") return;
    const dest = LEGACY_HASH_ROUTES[location.hash];
    if (dest) location.replace(dest);
  };
  window.addEventListener("hashchange", check);
  check();
}

export function initMenu() {
  const menu = document.querySelector<HTMLDialogElement>("[data-menu]");
  const openBtn = document.querySelector<HTMLButtonElement>("[data-menu-open]");
  if (!menu || !openBtn) return;
  openBtn.addEventListener("click", () => {
    lockScroll(true);
    menu.showModal();
  });
  menu.querySelector("[data-menu-close]")?.addEventListener("click", () => menu.close());
  menu.addEventListener("close", () => lockScroll(false));
}

// In-page links go through the smooth scroller, close the menu first, and
// expand a collapsed mobile case study if targeted.
export function initAnchors() {
  document.addEventListener("click", (e) => {
    const link = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute("href")?.slice(1);
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    e.preventDefault();
    const menu = document.querySelector<HTMLDialogElement>("[data-menu]");
    if (menu?.open) {
      menu.close();
      lockScroll(false);
    }
    if (target.matches("[data-case-collapsible]")) {
      setCaseExpanded(target, true);
    }
    scrollToTarget(id === "top" ? 0 : target);
    history.replaceState(null, "", id === "top" ? location.pathname : `#${id}`);
    if (id !== "top") {
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    }
  });
}

// Reveal blocks as they enter the viewport. Anything already inside or above
// the initial viewport is revealed immediately so tall items never stay blank.
export function initReveals(reducedMotion: boolean) {
  const items = [...document.querySelectorAll<HTMLElement>("[data-reveal]")];
  if (reducedMotion || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      }
    },
    { rootMargin: "0px 0px 40px 0px", threshold: 0 },
  );
  const vh = window.innerHeight || 900;
  for (const el of items) {
    if (el.getBoundingClientRect().top < vh) {
      el.classList.add("is-in");
    } else {
      io.observe(el);
    }
  }
}

function setCaseExpanded(article: HTMLElement, expanded: boolean) {
  article.dataset.expanded = expanded ? "true" : "false";
  const btn = article.querySelector<HTMLButtonElement>("[data-case-toggle]");
  if (btn) {
    btn.setAttribute("aria-expanded", expanded ? "true" : "false");
    btn.textContent = expanded ? "Show less" : "Read more";
  }
}

export function initCaseToggles() {
  const articles = [...document.querySelectorAll<HTMLElement>("[data-case-collapsible]")];
  if (articles.length === 0) return;
  const hashId = location.hash.slice(1);
  for (const article of articles) {
    if (hashId && article.id === hashId) {
      setCaseExpanded(article, true);
    }
    const btn = article.querySelector<HTMLButtonElement>("[data-case-toggle]");
    btn?.addEventListener("click", () => {
      const next = article.dataset.expanded !== "true";
      setCaseExpanded(article, next);
    });
  }
  window.addEventListener("hashchange", () => {
    const id = location.hash.slice(1);
    const hit = articles.find((a) => a.id === id);
    if (hit) setCaseExpanded(hit, true);
  });
}

export function initResumeSwitcher() {
  const root = document.querySelector<HTMLElement>("[data-resume-switcher]");
  if (!root) return;
  const tabs = [...root.querySelectorAll<HTMLButtonElement>("[data-resume-tab]")];
  const panels = [...document.querySelectorAll<HTMLElement>("[data-resume-panel]")];
  const download = document.querySelector<HTMLAnchorElement>("[data-resume-download]");
  const downloadLabel = document.querySelector<HTMLElement>("[data-resume-download-label]");
  if (tabs.length === 0 || panels.length === 0) return;

  const activate = (id: string, focusTab = false) => {
    for (const tab of tabs) {
      const selected = tab.dataset.resumeTab === id;
      tab.classList.toggle("is-active", selected);
      tab.setAttribute("aria-selected", selected ? "true" : "false");
      tab.tabIndex = selected ? 0 : -1;
      if (selected) {
        if (download && tab.dataset.pdf) download.href = tab.dataset.pdf;
        if (downloadLabel && tab.dataset.downloadLabel) downloadLabel.textContent = tab.dataset.downloadLabel;
        if (focusTab) tab.focus();
      }
    }
    for (const panel of panels) {
      const active = panel.dataset.resumePanel === id;
      panel.dataset.active = active ? "true" : "false";
      panel.hidden = !active;
    }
  };

  for (const tab of tabs) {
    tab.addEventListener("click", () => {
      const id = tab.dataset.resumeTab;
      if (id) activate(id);
    });
    tab.addEventListener("keydown", (e) => {
      const idx = tabs.indexOf(tab);
      let nextIdx = -1;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") nextIdx = (idx + 1) % tabs.length;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") nextIdx = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") nextIdx = 0;
      else if (e.key === "End") nextIdx = tabs.length - 1;
      if (nextIdx >= 0) {
        e.preventDefault();
        const nextId = tabs[nextIdx]?.dataset.resumeTab;
        if (nextId) activate(nextId, true);
      }
    });
  }

  const fromHash = location.hash.replace(/^#(?:panel-)?/, "");
  const initial = tabs.some((t) => t.dataset.resumeTab === fromHash)
    ? fromHash
    : (tabs[0]?.dataset.resumeTab ?? "programmes");
  activate(initial);
}

export function initCursor(finePointer: boolean, reducedMotion: boolean) {
  const dot = document.querySelector<HTMLElement>("[data-cursor]");
  if (!dot || !finePointer) return;
  let x = -100;
  let y = -100;
  let cx = x;
  let cy = y;
  let running = false;
  const frame = () => {
    cx += (x - cx) * (reducedMotion ? 1 : 0.3);
    cy += (y - cy) * (reducedMotion ? 1 : 0.3);
    dot.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
    if (Math.abs(x - cx) > 0.1 || Math.abs(y - cy) > 0.1) requestAnimationFrame(frame);
    else running = false;
  };
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    x = e.clientX;
    y = e.clientY;
    dot.classList.add("is-visible");
    if (!running) {
      running = true;
      requestAnimationFrame(frame);
    }
  });
  document.documentElement.addEventListener("pointerleave", () => dot.classList.remove("is-visible"));
  document.addEventListener("pointerover", (e) => {
    const hit = (e.target as Element | null)?.closest("a, button, [data-video-open], input");
    dot.classList.toggle("is-hover", Boolean(hit));
  });
}

export function initCopy() {
  document.querySelectorAll<HTMLButtonElement>("[data-copy]").forEach((btn) => {
    const label = btn.querySelector<HTMLElement>("[data-copy-label]");
    const status = btn.parentElement?.querySelector<HTMLElement>("[data-copy-status]");
    const original = label?.textContent ?? "";
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy ?? "");
        if (label) label.textContent = btn.dataset.copied ?? "";
        if (status) status.textContent = btn.dataset.copiedStatus ?? "";
        setTimeout(() => {
          if (label) label.textContent = original;
          if (status) status.textContent = "";
        }, 2000);
      } catch {
        window.location.href = `mailto:${btn.dataset.copy}`;
      }
    });
  });
}
