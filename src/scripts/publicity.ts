// Inspection lightbox for the print and publicity gallery on /programmes.
// Supports multi-piece sets (switching tabs + keyboard Left/Right arrows) and
// a reading-size zoom mode that opens at readable scale automatically on phones.

import { lockScroll } from "./scroll";

type Piece = {
  label: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  wide: boolean;
};

type GalleryEntry = {
  id: string;
  title: string;
  format: string;
  credit: string;
  pieces: Piece[];
};

export function initPublicity() {
  const modal = document.querySelector<HTMLDialogElement>("[data-publicity-modal]");
  const dataEl = document.getElementById("publicity-data");
  if (!modal || !dataEl) return;

  const img = modal.querySelector<HTMLImageElement>("[data-publicity-modal-img]");
  const title = modal.querySelector<HTMLElement>("[data-publicity-modal-title]");
  const format = modal.querySelector<HTMLElement>("[data-publicity-modal-format]");
  const credit = modal.querySelector<HTMLElement>("[data-publicity-modal-credit]");
  const hint = modal.querySelector<HTMLElement>("[data-publicity-hint]");
  const tabs = modal.querySelector<HTMLElement>("[data-publicity-tabs]");
  const viewport = modal.querySelector<HTMLElement>("[data-publicity-viewport]");
  const zoomBtn = modal.querySelector<HTMLButtonElement>("[data-publicity-zoom]");
  if (!img || !title || !format || !credit || !hint || !tabs || !viewport || !zoomBtn) return;

  const entries = JSON.parse(dataEl.textContent ?? "[]") as GalleryEntry[];
  const byId = new Map(entries.map((entry) => [entry.id, entry]));

  let opener: HTMLElement | null = null;
  let activeEntry: GalleryEntry | null = null;
  let activeIndex = 0;
  let zoomed = false;

  const syncZoom = () => {
    const piece = activeEntry?.pieces[activeIndex];
    viewport.classList.toggle("is-zoomed", zoomed);
    viewport.classList.toggle("is-wide", Boolean(piece?.wide));
    zoomBtn.setAttribute("aria-pressed", String(zoomed));
    zoomBtn.textContent = zoomed ? "Fit screen" : "Read size";
    hint.textContent = zoomed ? "Scroll to inspect details, or tap Fit screen." : "Tap Read size to zoom in.";
    viewport.scrollTo(0, 0);
  };

  const showPiece = (index: number) => {
    if (!activeEntry) return;
    activeIndex = Math.max(0, Math.min(activeEntry.pieces.length - 1, index));
    const piece = activeEntry.pieces[activeIndex];
    img.src = piece.src;
    img.alt = piece.alt;
    img.width = piece.width;
    img.height = piece.height;

    tabs.querySelectorAll<HTMLButtonElement>(".pmodal__tab").forEach((btn, i) => {
      const on = i === activeIndex;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-selected", String(on));
    });

    // On narrow phones, open dense brochures and 2:1 banners at reading scale
    // automatically so every heading and caption is legible right away.
    const narrowPhone = window.innerWidth <= 640;
    zoomed = narrowPhone;
    syncZoom();
  };

  const openEntry = (id: string, pieceIndex: number, trigger: HTMLElement) => {
    const entry = byId.get(id);
    if (!entry) return;
    opener = trigger;
    activeEntry = entry;
    title.textContent = entry.title;
    format.textContent = entry.format;
    credit.textContent = entry.credit;

    tabs.replaceChildren();
    if (entry.pieces.length > 1) {
      tabs.hidden = false;
      entry.pieces.forEach((piece, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pmodal__tab";
        btn.setAttribute("role", "tab");
        btn.textContent = piece.label;
        btn.addEventListener("click", () => showPiece(i));
        tabs.appendChild(btn);
      });
    } else {
      tabs.hidden = true;
    }

    lockScroll(true);
    modal.showModal();
    showPiece(pieceIndex);
  };

  const close = () => {
    if (modal.open) modal.close();
  };

  zoomBtn.addEventListener("click", () => {
    zoomed = !zoomed;
    syncZoom();
  });

  modal.addEventListener("close", () => {
    lockScroll(false);
    opener?.focus({ preventScroll: true });
    opener = null;
    activeEntry = null;
  });

  modal.addEventListener("click", (e) => {
    if (e.target === modal) close();
  });
  modal.querySelector("[data-publicity-close]")?.addEventListener("click", close);

  modal.addEventListener("keydown", (e) => {
    if (!activeEntry || activeEntry.pieces.length <= 1) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      showPiece((activeIndex + 1) % activeEntry.pieces.length);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      showPiece((activeIndex - 1 + activeEntry.pieces.length) % activeEntry.pieces.length);
    }
  });

  document.addEventListener("click", (e) => {
    const trigger = (e.target as Element | null)?.closest<HTMLElement>("[data-publicity-open]");
    if (!trigger) return;
    openEntry(trigger.dataset.publicityOpen ?? "", Number(trigger.dataset.publicityPiece ?? 0), trigger);
  });
}
