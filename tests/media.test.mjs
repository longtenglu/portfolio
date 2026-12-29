// @ts-check
// End-to-end checks for scripts/media/build-media.mjs. Each run executes the
// real command against a synthetic clip in a temporary project, so the checks
// observe the files and the manifest the pipeline actually produces.

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { appendFileSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const BUILD_SCRIPT = fileURLToPath(new URL("../scripts/media/build-media.mjs", import.meta.url));

/** @typedef {{ path: string, fingerprint: string | null, sha256: string, width?: number, duration?: number, url: string | null }} OutputFile */
/** @typedef {{ videos: Record<string, { orientation?: string, full: OutputFile, preview: OutputFile, poster: OutputFile }>, stills: Record<string, OutputFile> }} Manifest */
/** @typedef {{ poster: number, crop: string, full: [number, number] }} Settings */

/** @type {Settings} */
const BASE = { poster: 0.5, crop: "240:135:120:67", full: [320, 180] };
/** @type {Settings} */
const CHANGED = { ...BASE, poster: 0.9, crop: "200:112:40:20" };

/** @param {Settings} settings */
function jobsModule(settings) {
  return `export const VIDEOS = [
  { id: "clip", orientation: "landscape", crop: ${JSON.stringify(settings.crop)}, poster: ${settings.poster}, preview: { start: 0.2, duration: 1.0 } },
];

export const STILLS = [
  { id: "frame", source: "clip", at: ${settings.poster}, crop: ${JSON.stringify(settings.crop)} },
];

export const SIZES = {
  landscape: { full: ${JSON.stringify(settings.full)}, preview: [160, 90], poster: [160, 90] },
  portrait: { full: [180, 320], preview: [90, 160], poster: [90, 160] },
  still: [96, 120],
};

export const LOUDNESS = { integrated: -14, tolerance: 0.5, truePeakLimit: -1.5, ceiling: -2.5 };
`;
}

/** @returns {string} */
function setup() {
  const root = mkdtempSync(path.join(tmpdir(), "media-build-"));
  mkdirSync(path.join(root, "scripts/media"), { recursive: true });
  mkdirSync(path.join(root, "src/data"), { recursive: true });
  copyFileSync(BUILD_SCRIPT, path.join(root, "scripts/media/build-media.mjs"));
  const source = path.join(root, "source.mp4");
  execFileSync("ffmpeg", [
    "-hide_banner", "-loglevel", "error", "-y",
    "-f", "lavfi", "-i", "testsrc2=size=480x270:rate=24:duration=2.5",
    "-f", "lavfi", "-i", "sine=frequency=440:sample_rate=48000:duration=2.5",
    "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-shortest", source,
  ]);
  writeFileSync(path.join(root, "sources.json"), JSON.stringify({ clip: source }));
  return root;
}

/** @param {string} root */
function readManifest(root) {
  return /** @type {Manifest} */ (JSON.parse(readFileSync(path.join(root, "src/data/media.json"), "utf8")));
}

/** @param {string} root */
function outputs(root) {
  const manifest = readManifest(root);
  return {
    full: manifest.videos.clip.full,
    preview: manifest.videos.clip.preview,
    poster: manifest.videos.clip.poster,
    still: manifest.stills.frame,
  };
}

/**
 * @param {string} root
 * @param {string[]} [args]
 */
function run(root, args = []) {
  return execFileSync(process.execPath, [path.join(root, "scripts/media/build-media.mjs"), ...args], {
    env: { ...process.env, MEDIA_DIR: path.join(root, "media"), MEDIA_SOURCES: path.join(root, "sources.json") },
    encoding: "utf8",
  });
}

/**
 * @param {string} root
 * @param {Record<string, OutputFile>} files
 */
function mtimes(root, files) {
  /** @type {Record<string, bigint>} */
  const result = {};
  for (const [name, file] of Object.entries(files)) {
    result[name] = statSync(path.join(root, "media", file.path), { bigint: true }).mtimeNs;
  }
  return result;
}

/** @param {string} root */
function addUrls(root) {
  const manifest = readManifest(root);
  /** @param {OutputFile} file */
  const add = (file) => {
    file.url = `https://example.test/${file.path}`;
  };
  for (const video of Object.values(manifest.videos)) {
    add(video.full);
    add(video.preview);
    add(video.poster);
  }
  add(manifest.stills.frame);
  writeFileSync(path.join(root, "src/data/media.json"), `${JSON.stringify(manifest, null, 2)}\n`);
}

/**
 * Changes one byte inside a file without changing its length.
 * @param {string} file
 */
function flipByte(file) {
  const bytes = readFileSync(file);
  const at = Math.floor(bytes.length / 2);
  bytes[at] = bytes[at] ^ 0xff;
  writeFileSync(file, bytes);
}

/** @param {string} log */
function assertEveryOutputReencoded(log) {
  assert.match(log, /clip: full copy/);
  assert.match(log, /clip: poster/);
  assert.match(log, /clip: hover preview/);
  assert.match(log, /frame: still/);
}

/**
 * @param {ReturnType<typeof outputs>} actual
 * @param {ReturnType<typeof outputs>} expected
 * @param {string} phase
 */
function assertOutputsReencoded(actual, expected, phase) {
  assert.equal(actual.full.sha256, expected.full.sha256, `${phase}: the full copy is re-encoded, not adopted from the stale file`);
  assert.equal(actual.preview.sha256, expected.preview.sha256, `${phase}: the preview is re-encoded, not adopted from the stale file`);
  assert.equal(actual.poster.sha256, expected.poster.sha256, `${phase}: the poster is re-encoded, not adopted from the stale file`);
  assert.equal(actual.still.sha256, expected.still.sha256, `${phase}: the still is re-encoded, not adopted from the stale file`);
  assert.equal(actual.full.fingerprint, expected.full.fingerprint, `${phase}: the full copy keeps the current fingerprint`);
  assert.equal(actual.preview.fingerprint, expected.preview.fingerprint, `${phase}: the preview keeps the current fingerprint`);
  assert.equal(actual.poster.fingerprint, expected.poster.fingerprint, `${phase}: the poster keeps the current fingerprint`);
  assert.equal(actual.still.fingerprint, expected.still.fingerprint, `${phase}: the still keeps the current fingerprint`);
}

test("build-media re-encodes an output when its settings change and handles manifests without a reel", () => {
  const root = setup();
  try {
    writeFileSync(path.join(root, "scripts/media/videos.mjs"), jobsModule(BASE));
    // Seed a legacy manifest containing a stale reel entry to prove rebuild drops it cleanly.
    writeFileSync(
      path.join(root, "src/data/media.json"),
      JSON.stringify({ videos: {}, reel: { video: { path: "hero-reel/hero-reel.mp4", url: null } }, stills: {} }),
    );

    run(root);
    const manifest = readManifest(root);
    assert.equal("reel" in manifest, false, "manifest omits removed reel key");
    const first = outputs(root);
    for (const file of Object.values(first)) {
      assert.equal(typeof file.fingerprint, "string", `${file.path} records its settings`);
      assert.equal(file.url, null);
    }
    const firstMtimes = mtimes(root, first);

    addUrls(root);
    const secondLog = run(root);
    assert.doesNotMatch(secondLog, /full copy|hover preview|poster/, "a matching fingerprint skips the encode");
    assert.deepEqual(mtimes(root, first), firstMtimes, "an unchanged build leaves every file alone");
    const second = outputs(root);
    assert.equal(second.full.url, "https://example.test/clip/clip.mp4");
    assert.equal(second.poster.url, "https://example.test/clip/clip-poster.avif");

    writeFileSync(path.join(root, "scripts/media/videos.mjs"), jobsModule({ ...BASE, poster: 0.9 }));
    run(root);
    const retimed = outputs(root);
    assert.equal(retimed.full.sha256, first.full.sha256);
    assert.equal(retimed.preview.sha256, first.preview.sha256);
    assert.notEqual(retimed.poster.sha256, first.poster.sha256, "a new poster time re-encodes the poster");
    assert.notEqual(retimed.still.sha256, first.still.sha256, "a new frame time re-encodes the still");
    assert.equal(retimed.poster.url, null, "changed bytes clear the hosted URL");
    assert.equal(retimed.still.url, null);
    assert.equal(retimed.full.url, "https://example.test/clip/clip.mp4");

    const croppedSettings = { ...BASE, poster: 0.9, crop: "200:112:40:20" };
    writeFileSync(path.join(root, "scripts/media/videos.mjs"), jobsModule(croppedSettings));
    run(root, ["--only", "other"]);
    const skipped = outputs(root);
    assert.equal(skipped.preview.fingerprint, retimed.preview.fingerprint, "a skipped job keeps its old fingerprint");
    assert.deepEqual(mtimes(root, skipped), mtimes(root, retimed), "a skipped job reuses the files it has");

    run(root);
    const cropped = outputs(root);
    assert.equal(cropped.full.sha256, first.full.sha256);
    assert.notEqual(cropped.preview.sha256, retimed.preview.sha256, "a new crop re-encodes the preview");
    assert.notEqual(cropped.poster.sha256, retimed.poster.sha256, "a new crop re-encodes the poster");
    assert.notEqual(cropped.still.sha256, retimed.still.sha256, "a new crop re-encodes the still");
    assert.equal(cropped.preview.url, null);
    assert.equal(cropped.full.url, "https://example.test/clip/clip.mp4");

    writeFileSync(path.join(root, "scripts/media/videos.mjs"), jobsModule({ ...croppedSettings, full: [240, 136] }));
    run(root);
    const resized = outputs(root);
    assert.notEqual(resized.full.sha256, cropped.full.sha256, "a new output size re-encodes the full copy");
    assert.equal(resized.full.width, 240);
    assert.equal(resized.preview.sha256, cropped.preview.sha256);

    const beforeForce = mtimes(root, resized);
    run(root, ["--force"]);
    const forced = outputs(root);
    assert.equal(forced.full.fingerprint, resized.full.fingerprint);
    const forcedMtimes = mtimes(root, forced);
    for (const name of Object.keys(beforeForce)) {
      assert.notEqual(forcedMtimes[name], beforeForce[name], `--force re-encodes ${name}`);
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("build-media supports 4:5 orientation and trimEnd", () => {
  const root = setup();
  try {
    writeFileSync(
      path.join(root, "scripts/media/videos.mjs"),
      `export const VIDEOS = [
  { id: "clip", orientation: "4:5", poster: 0.3, preview: { start: 0.1, duration: 0.8 }, trimEnd: 1.5 },
];
export const STILLS = [];
export const SIZES = {
  landscape: { full: [320, 180], preview: [160, 90], poster: [160, 90] },
  portrait: { full: [180, 320], preview: [90, 160], poster: [90, 160] },
  "4:5": { full: [160, 200], preview: [80, 100], poster: [80, 100] },
  still: [96, 120],
};
export const LOUDNESS = { integrated: -14, tolerance: 0.5, truePeakLimit: -1.5, ceiling: -2.5 };
`,
    );
    run(root);
    const clip = readManifest(root).videos.clip;
    assert.equal(clip.orientation, "4:5");
    assert.ok(clip.full.duration !== undefined && clip.full.duration <= 1.65, `expected trimmed duration <= 1.65s, got ${clip.full.duration}`);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("build-media re-encodes outputs whose bytes no longer match the manifest", () => {
  const root = setup();
  try {
    writeFileSync(path.join(root, "scripts/media/videos.mjs"), jobsModule(BASE));
    run(root);
    const stale = outputs(root);
    for (const file of [stale.preview, stale.poster, stale.still]) {
      const copy = path.join(root, "stale", file.path);
      mkdirSync(path.dirname(copy), { recursive: true });
      copyFileSync(path.join(root, "media", file.path), copy);
    }

    writeFileSync(path.join(root, "scripts/media/videos.mjs"), jobsModule(CHANGED));
    run(root);
    const expected = outputs(root);
    assert.notEqual(expected.preview.sha256, stale.preview.sha256, "the new settings change the preview bytes");
    assert.notEqual(expected.poster.sha256, stale.poster.sha256, "the new settings change the poster bytes");
    assert.notEqual(expected.still.sha256, stale.still.sha256, "the new settings change the still bytes");

    copyFileSync(path.join(root, "stale", stale.preview.path), path.join(root, "media", expected.preview.path));
    copyFileSync(path.join(root, "stale", stale.poster.path), path.join(root, "media", expected.poster.path));
    copyFileSync(path.join(root, "stale", stale.still.path), path.join(root, "media", expected.still.path));
    appendFileSync(path.join(root, "media", expected.full.path), Buffer.from([0]));

    const lengthLog = run(root);
    assertEveryOutputReencoded(lengthLog);
    assertOutputsReencoded(outputs(root), expected, "a stale length");

    for (const file of [expected.full, expected.preview, expected.poster, expected.still]) {
      flipByte(path.join(root, "media", file.path));
    }
    const hashLog = run(root);
    assertEveryOutputReencoded(hashLog);
    const rehashed = outputs(root);
    assertOutputsReencoded(rehashed, expected, "stale bytes of the same length");

    flipByte(path.join(root, "media", rehashed.poster.path));
    const skippedLog = run(root, ["--only", "other"]);
    assert.doesNotMatch(skippedLog, /full copy|poster|hover preview/);
    const skipped = outputs(root);
    assert.equal(skipped.poster.fingerprint, null, "a skipped output whose bytes differ is not stamped current");
    assert.notEqual(skipped.poster.sha256, expected.poster.sha256, "the skipped output records the bytes it actually has");
    assert.equal(skipped.preview.fingerprint, expected.preview.fingerprint, "an untouched skipped output keeps its fingerprint");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
