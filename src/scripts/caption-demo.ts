// Real browser-side caption grouping, two-line balancing, timeline placement,
// word-by-word reveal and SRT / HyperFrames HTML generator for /ai-projects#demo.

export type TimedWord = { word: string; start: number; end: number };
export type SampleClip = { id: string; label: string; note: string; words: TimedWord[] };
export type CaptionPlate = {
  index: number;
  start: number;
  end: number;
  lines: TimedWord[][];
  words: TimedWord[];
};

/**
 * Turns arbitrary edited text into word-level timestamps at realistic speech
 * cadence (~2.8 words/sec with punctuation pauses) so visitors can test their
 * own sentences through the exact same grouping engine.
 */
function synthesizeWords(text: string): TimedWord[] {
  const tokens = text
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const out: TimedWord[] = [];
  let t = 0.2;
  for (const token of tokens) {
    const letters = token.replace(/[^a-z0-9]/gi, "").length || 2;
    const dur = Math.min(0.62, Math.max(0.16, 0.12 + letters * 0.042));
    const end = Number((t + dur).toFixed(2));
    out.push({ word: token, start: Number(t.toFixed(2)), end });
    const pause = /[.!?]$/.test(token) ? 0.56 : /[,;:]$/.test(token) ? 0.24 : 0.04;
    t = end + pause;
  }
  return out;
}

function lineText(words: TimedWord[]): string {
  return words.map((w) => w.word).join(" ");
}

/**
 * Splits a plate's words into at most two balanced lines within maxChars.
 */
function balanceTwoLines(words: TimedWord[], maxChars: number): TimedWord[][] {
  const full = lineText(words);
  if (full.length <= maxChars || words.length <= 1) return [words];
  let bestIdx = 1;
  let bestScore = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = lineText(words.slice(0, i)).length;
    const b = lineText(words.slice(i)).length;
    const overflow = Math.max(0, a - maxChars) + Math.max(0, b - maxChars);
    const diff = Math.abs(a - b);
    const score = overflow * 100 + diff;
    if (score < bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }
  return [words.slice(0, bestIdx), words.slice(bestIdx)];
}

/**
 * Groups timed words into two-line caption plates respecting maxChars per line
 * and pauseMs silence breaks.
 */
export function buildPlates(words: TimedWord[], maxChars: number, pauseMs: number): CaptionPlate[] {
  if (!words.length) return [];
  const pauseSec = pauseMs / 1000;
  const maxPlateChars = maxChars * 2;
  const plates: CaptionPlate[] = [];
  let bucket: TimedWord[] = [];

  const flush = () => {
    if (!bucket.length) return;
    plates.push({
      index: plates.length + 1,
      start: bucket[0].start,
      end: bucket[bucket.length - 1].end,
      lines: balanceTwoLines(bucket, maxChars),
      words: bucket,
    });
    bucket = [];
  };

  for (const w of words) {
    const prev = bucket[bucket.length - 1];
    const gap = prev ? w.start - prev.end : 0;
    const candidate = [...bucket, w];
    const candidateLen = lineText(candidate).length;
    const sentenceBreak = prev ? /[.!?]$/.test(prev.word) : false;

    if (bucket.length > 0 && (gap >= pauseSec || sentenceBreak || candidateLen > maxPlateChars)) {
      flush();
    }
    bucket.push(w);
  }
  flush();
  return plates;
}

function formatSrtTime(sec: number): string {
  const totalMs = Math.max(0, Math.round(sec * 1000));
  const h = Math.floor(totalMs / 3600000);
  const m = Math.floor((totalMs % 3600000) / 60000);
  const s = Math.floor((totalMs % 60000) / 1000);
  const ms = totalMs % 1000;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
}

function formatClock(sec: number): string {
  const s = Math.max(0, sec);
  const mins = Math.floor(s / 60);
  const rem = (s % 60).toFixed(2).padStart(5, "0");
  return `${String(mins).padStart(2, "0")}:${rem}`;
}

export function renderSrt(plates: CaptionPlate[]): string {
  return plates
    .map((p) => {
      const text = p.lines.map(lineText).join("\n");
      return `${p.index}\n${formatSrtTime(p.start)} --> ${formatSrtTime(p.end)}\n${text}`;
    })
    .join("\n\n");
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function renderHyperFramesHtml(plates: CaptionPlate[]): string {
  return plates
    .map((p) => {
      const lines = p.lines
        .map((line) =>
          line.map((w) => `<span class="w" data-t="${w.start.toFixed(2)}">${escapeHtml(w.word)}</span>`).join(" "),
        )
        .join("<br />");
      return `<div class="plate" data-in="${p.start.toFixed(2)}" data-out="${p.end.toFixed(2)}">\n  ${lines}\n</div>`;
    })
    .join("\n");
}

export function initCaptionDemo(reducedMotion: boolean) {
  const root = document.querySelector<HTMLElement>("[data-caption-demo]");
  const dataEl = document.getElementById("caption-demo-data");
  if (!root || !dataEl) return;

  const samples = JSON.parse(dataEl.textContent ?? "[]") as SampleClip[];
  if (!samples.length) return;

  const plateEl = root.querySelector<HTMLElement>("[data-demo-plate]");
  const timecodeEl = root.querySelector<HTMLElement>("[data-demo-timecode]");
  const playBtn = root.querySelector<HTMLButtonElement>("[data-demo-play]");
  const playLabel = root.querySelector<HTMLElement>("[data-demo-play-label]");
  const resetBtn = root.querySelector<HTMLButtonElement>("[data-demo-reset]");
  const scrub = root.querySelector<HTMLInputElement>("[data-demo-scrub]");
  const safeEl = root.querySelector<HTMLElement>("[data-demo-safe]");
  const safeToggle = root.querySelector<HTMLInputElement>("[data-demo-safe-toggle]");
  const transcriptEl = root.querySelector<HTMLTextAreaElement>("[data-demo-transcript]");
  const noteEl = root.querySelector<HTMLElement>("[data-demo-sample-note]");
  const charsInput = root.querySelector<HTMLInputElement>("[data-demo-chars]");
  const charsVal = root.querySelector<HTMLOutputElement>("[data-demo-chars-val]");
  const pauseInput = root.querySelector<HTMLInputElement>("[data-demo-pause]");
  const pauseVal = root.querySelector<HTMLOutputElement>("[data-demo-pause-val]");
  const statsEl = root.querySelector<HTMLElement>("[data-demo-stats]");
  const rulerEl = root.querySelector<HTMLElement>("[data-demo-ruler]");
  const playhead = root.querySelector<HTMLElement>("[data-demo-playhead]");
  const platesLane = root.querySelector<HTMLElement>("[data-demo-plates-lane]");
  const wordsLane = root.querySelector<HTMLElement>("[data-demo-words-lane]");
  const outputEl = root.querySelector<HTMLElement>("[data-demo-output]");
  const copyBtn = root.querySelector<HTMLButtonElement>("[data-demo-copy]");
  const copyStatus = root.querySelector<HTMLElement>("[data-demo-copy-status]");

  if (
    !plateEl ||
    !timecodeEl ||
    !playBtn ||
    !playLabel ||
    !resetBtn ||
    !scrub ||
    !transcriptEl ||
    !charsInput ||
    !charsVal ||
    !pauseInput ||
    !pauseVal ||
    !statsEl ||
    !rulerEl ||
    !playhead ||
    !platesLane ||
    !wordsLane ||
    !outputEl ||
    !copyBtn
  ) {
    return;
  }

  let activeSample = samples[0];
  let words: TimedWord[] = activeSample.words.map((w) => ({ ...w }));
  let plates: CaptionPlate[] = [];
  let duration = 8.4;
  let currentTime = 0.6;
  let format: "srt" | "html" = "srt";
  let playing = false;
  let lastTick = 0;
  let rafId = 0;
  let renderedPlateIndex = -1;

  const setPlaying = (next: boolean) => {
    playing = next;
    playLabel.textContent = playing ? "Pause" : "Play";
    playBtn.setAttribute("aria-pressed", String(playing));
    if (playing) {
      if (currentTime >= duration - 0.05) currentTime = 0;
      lastTick = performance.now();
      rafId = requestAnimationFrame(tick);
    } else if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const renderAtTime = () => {
    timecodeEl.textContent = `${formatClock(currentTime)} / ${formatClock(duration)}`;
    scrub.value = currentTime.toFixed(2);

    const ratio = duration > 0 ? Math.min(1, Math.max(0, currentTime / duration)) : 0;
    // CSS places it along the lane, so it stays put when the layout changes.
    playhead.style.setProperty("--at", ratio.toFixed(4));

    const activePlate =
      plates.find((p) => currentTime >= p.start - 0.08 && currentTime <= p.end + 0.14) ?? null;

    if (!activePlate) {
      if (renderedPlateIndex !== -1) {
        plateEl.replaceChildren();
        renderedPlateIndex = -1;
      }
    } else {
      if (renderedPlateIndex !== activePlate.index) {
        renderedPlateIndex = activePlate.index;
        plateEl.replaceChildren();
        activePlate.lines.forEach((line, lineIdx) => {
          if (lineIdx > 0) plateEl.appendChild(document.createElement("br"));
          line.forEach((w, wordIdx) => {
            if (wordIdx > 0) plateEl.appendChild(document.createTextNode(" "));
            const span = document.createElement("span");
            span.className = "w";
            span.dataset.start = String(w.start);
            span.dataset.end = String(w.end);
            span.textContent = w.word;
            plateEl.appendChild(span);
          });
        });
      }
      plateEl.querySelectorAll<HTMLElement>(".w").forEach((span) => {
        const st = Number(span.dataset.start);
        const en = Number(span.dataset.end);
        const spoken = currentTime >= st - (reducedMotion ? 0 : 0.04);
        const active = currentTime >= st - 0.04 && currentTime <= en + 0.06;
        span.classList.toggle("is-spoken", spoken);
        span.classList.toggle("is-active", active);
      });
    }

    platesLane.querySelectorAll<HTMLElement>(".tl-plate").forEach((el) => {
      el.classList.toggle("is-current", Number(el.dataset.plateIdx) === activePlate?.index);
    });
    wordsLane.querySelectorAll<HTMLElement>(".tl-word").forEach((el) => {
      const st = Number(el.dataset.start);
      const en = Number(el.dataset.end);
      el.classList.toggle("is-active", currentTime >= st && currentTime <= en);
    });
  };

  const recompute = () => {
    const maxChars = Number(charsInput.value);
    const pauseMs = Number(pauseInput.value);
    charsVal.textContent = String(maxChars);
    pauseVal.textContent = String(pauseMs);

    plates = buildPlates(words, maxChars, pauseMs);
    duration = Math.max(1, words.length ? words[words.length - 1].end + 0.2 : 1);
    scrub.max = duration.toFixed(2);
    if (currentTime > duration) currentTime = 0;

    // Ruler ticks
    rulerEl.replaceChildren();
    for (let i = 0; i <= 4; i++) {
      const span = document.createElement("span");
      span.textContent = `${((duration * i) / 4).toFixed(1)}s`;
      rulerEl.appendChild(span);
    }

    // V1 plates lane
    platesLane.replaceChildren();
    for (const plate of plates) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tl-plate";
      btn.dataset.plateIdx = String(plate.index);
      const left = (plate.start / duration) * 100;
      const width = Math.max(2, ((plate.end - plate.start) / duration) * 100);
      btn.style.left = `${left.toFixed(2)}%`;
      btn.style.width = `${width.toFixed(2)}%`;
      btn.textContent = `${plate.index}. ${plate.words.map((w) => w.word).join(" ")}`;
      btn.title = `${plate.start.toFixed(2)}s - ${plate.end.toFixed(2)}s`;
      btn.addEventListener("click", () => {
        setPlaying(false);
        currentTime = plate.start;
        renderAtTime();
      });
      platesLane.appendChild(btn);
    }

    // A1 words lane
    wordsLane.replaceChildren();
    for (const w of words) {
      const bar = document.createElement("span");
      bar.className = "tl-word";
      bar.dataset.start = String(w.start);
      bar.dataset.end = String(w.end);
      bar.style.left = `${((w.start / duration) * 100).toFixed(2)}%`;
      bar.style.width = `${Math.max(0.8, ((w.end - w.start) / duration) * 100).toFixed(2)}%`;
      wordsLane.appendChild(bar);
    }

    const maxLines = Math.max(0, ...plates.map((p) => p.lines.length));
    const avgWps = duration > 0 ? (words.length / duration).toFixed(1) : "0.0";
    statsEl.textContent = `${plates.length} plates  ·  ${words.length} words  ·  max ${maxLines} lines/plate  ·  ${avgWps} words/sec`;

    outputEl.textContent = format === "srt" ? renderSrt(plates) : renderHyperFramesHtml(plates);
    renderedPlateIndex = -1;
    renderAtTime();
  };

  const tick = (now: number) => {
    if (!playing) return;
    const dt = Math.min(0.1, (now - lastTick) / 1000);
    lastTick = now;
    currentTime += dt;
    if (currentTime >= duration) {
      currentTime = duration;
      renderAtTime();
      setPlaying(false);
      return;
    }
    renderAtTime();
    rafId = requestAnimationFrame(tick);
  };

  const loadSample = (sample: SampleClip) => {
    setPlaying(false);
    activeSample = sample;
    words = sample.words.map((w) => ({ ...w }));
    transcriptEl.value = words.map((w) => w.word).join(" ");
    if (noteEl) noteEl.textContent = sample.note;
    root.querySelectorAll<HTMLButtonElement>("[data-demo-sample]").forEach((btn) => {
      const on = btn.dataset.demoSample === sample.id;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", String(on));
    });
    currentTime = Math.min(0.6, words[0]?.start ?? 0);
    recompute();
  };

  root.querySelectorAll<HTMLButtonElement>("[data-demo-sample]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const found = samples.find((s) => s.id === btn.dataset.demoSample);
      if (found) loadSample(found);
    });
  });

  transcriptEl.addEventListener("input", () => {
    setPlaying(false);
    const original = activeSample.words.map((w) => w.word).join(" ");
    words = transcriptEl.value.trim() === original ? activeSample.words.map((w) => ({ ...w })) : synthesizeWords(transcriptEl.value);
    if (noteEl && transcriptEl.value.trim() !== original) {
      noteEl.textContent = "Custom text timed in the browser (~2.8 words/sec with punctuation pauses).";
    }
    recompute();
  });

  charsInput.addEventListener("input", recompute);
  pauseInput.addEventListener("input", recompute);

  scrub.addEventListener("input", () => {
    setPlaying(false);
    currentTime = Number(scrub.value);
    renderAtTime();
  });

  playBtn.addEventListener("click", () => setPlaying(!playing));
  resetBtn.addEventListener("click", () => {
    setPlaying(false);
    currentTime = 0;
    renderAtTime();
  });

  safeToggle?.addEventListener("change", () => {
    if (safeEl) safeEl.hidden = !safeToggle.checked;
  });

  root.querySelectorAll<HTMLButtonElement>("[data-demo-format]").forEach((tab) => {
    tab.addEventListener("click", () => {
      format = tab.dataset.demoFormat === "html" ? "html" : "srt";
      root.querySelectorAll<HTMLButtonElement>("[data-demo-format]").forEach((t) => {
        const active = t.dataset.demoFormat === format;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      outputEl.textContent = format === "srt" ? renderSrt(plates) : renderHyperFramesHtml(plates);
    });
  });

  copyBtn.addEventListener("click", async () => {
    const text = outputEl.textContent ?? "";
    try {
      await navigator.clipboard.writeText(text);
      copyBtn.textContent = "Copied";
      if (copyStatus) copyStatus.textContent = `${format.toUpperCase()} output copied`;
      setTimeout(() => {
        copyBtn.textContent = "Copy output";
        if (copyStatus) copyStatus.textContent = "";
      }, 1800);
    } catch {
      copyBtn.textContent = "Select text";
    }
  });

  loadSample(samples[0]);
}
