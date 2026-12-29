// @ts-check
// What the media pipeline makes: each video's web copies and the production
// stills. Times are in seconds of the source file. Source file paths are NOT
// here: they live in a local JSON file outside the repo (see
// sources.example.json), so the repo never records where the masters sit on
// disk.

/**
 * @typedef {"landscape" | "portrait" | "4:5"} Orientation
 * @typedef {{ crf?: number, preset?: string, maxrate?: string, bufsize?: string, profile?: string }} EncodeOverrides
 * @typedef {{
 *   id: string,
 *   orientation: Orientation,
 *   poster: number,
 *   preview: { start: number, duration: number },
 *   crop?: string,
 *   trimEnd?: number,
 *   encode?: EncodeOverrides,
 * }} VideoJob
 * @typedef {{ id: string, source: string, at?: number, crop?: string, file?: string }} StillJob
 */

// `crop` is the w:h:x:y framing of the master that the card shows. Existing
// cards keep their framing crops and poster/preview windows; new additions
// may keep logos when clean. `claude-for-tax-professionals` uses the clean
// portfolio cut.

/** @type {VideoJob[]} */
export const VIDEOS = [
  { id: "tax-is-networking", orientation: "portrait", crop: "945:1680:67:0", poster: 19.4, preview: { start: 3.0, duration: 5.5 } },
  { id: "china-trip", orientation: "portrait", crop: "954:1696:30:224", poster: 12.0, preview: { start: 46.0, duration: 5.5 } },
  // No crop: the source must be the branding-free portfolio cut, never the master.
  { id: "claude-for-tax-professionals", orientation: "portrait", poster: 46.0, preview: { start: 41.0, duration: 5.5 } },
  { id: "bear-amsterdam-during", orientation: "portrait", crop: "918:1632:43:288", poster: 31.0, preview: { start: 29.0, duration: 5.5 } },
  { id: "bear-munich", orientation: "portrait", crop: "918:1632:81:288", poster: 25.0, preview: { start: 45.0, duration: 5.5 } },
  { id: "podcast-economic-substance", orientation: "portrait", poster: 2.0, preview: { start: 0.0, duration: 5.5 } },
  { id: "ecobuddy", orientation: "landscape", poster: 22.0, preview: { start: 69.5, duration: 5.5 } },
  // Reused web copies already encoded from the 31 July 2026 recap (ribbon-cutting poster & preview).
  { id: "anniversary-recap", orientation: "portrait", poster: 26.0, preview: { start: 24.0, duration: 5.5 } },
  // Newly added films (targeted at 3 to 4 Mbps ceiling to keep total media compact).
  { id: "atp-promo", orientation: "landscape", poster: 2.7, preview: { start: 55.0, duration: 5.5 }, encode: { crf: 24, maxrate: "3.8M", bufsize: "7.6M" } },
  { id: "scciob-mou", orientation: "portrait", poster: 53.3, preview: { start: 47.0, duration: 5.5 }, encode: { crf: 24, maxrate: "3.8M", bufsize: "7.6M" } },
  { id: "iivt-early-bird", orientation: "portrait", poster: 10.2, preview: { start: 10.0, duration: 5.5 }, encode: { crf: 24, maxrate: "3.8M", bufsize: "7.6M" } },
  { id: "wenz-promo", orientation: "portrait", poster: 3.6, preview: { start: 72.0, duration: 5.5 }, encode: { crf: 24, maxrate: "3.8M", bufsize: "7.6M" } },
  { id: "stari-vincent-promo", orientation: "portrait", poster: 4.3, preview: { start: 68.0, duration: 5.5 }, encode: { crf: 24, maxrate: "3.8M", bufsize: "7.6M" } },
  { id: "rosenbloom-promo", orientation: "landscape", poster: 36.6, preview: { start: 22.0, duration: 5.5 }, encode: { crf: 24, maxrate: "3.8M", bufsize: "7.6M" } },
  { id: "e-filing-interview", orientation: "portrait", poster: 20.4, preview: { start: 18.0, duration: 5.5 }, encode: { crf: 24, maxrate: "3.8M", bufsize: "7.6M" } },
  { id: "farewell-tribute", orientation: "portrait", poster: 7.1, preview: { start: 160.0, duration: 5.5 }, encode: { crf: 24, maxrate: "3.8M", bufsize: "7.6M" } },
  // Trimmed to 89.4s to drop the 1.7s black tail; same id allows a drop-in swap if re-exported.
  { id: "bear-conference", orientation: "portrait", poster: 50.0, preview: { start: 48.0, duration: 5.5 }, trimEnd: 89.4, encode: { crf: 24, maxrate: "3.8M", bufsize: "7.6M" } },
  // Tax Academy podcast previews (4:5 1080x1350 guest-only cuts with dark blue caption panel).
  { id: "podcast-schon", orientation: "4:5", poster: 12.0, preview: { start: 10.0, duration: 5.5 } },
  { id: "podcast-pistone", orientation: "4:5", poster: 27.0, preview: { start: 25.0, duration: 5.5 } },
  { id: "podcast-gepp", orientation: "4:5", poster: 21.0, preview: { start: 19.0, duration: 5.5 } },
  { id: "podcast-septriadi", orientation: "4:5", poster: 35.0, preview: { start: 33.0, duration: 5.5 } },
  { id: "podcast-koh", orientation: "4:5", poster: 14.0, preview: { start: 12.0, duration: 5.5 } },
  { id: "podcast-de-la-feria", orientation: "4:5", poster: 23.0, preview: { start: 21.0, duration: 5.5 } },
  { id: "podcast-rosenbloom", orientation: "4:5", poster: 14.0, preview: { start: 12.0, duration: 5.5 } },
];

// Production stills for "How a film gets made": one frame or image per step,
// cropped to 4:5. `source` is a key in the sources file. A video source takes
// `at` (seconds); an image source is used as it is. Crops keep logo bugs and
// clutter out of frame; `step-captions` frames the speaker with timed captions.
// `file` names the output when it differs from the id, so a redrawn still never
// overwrites the one an earlier version of the site serves.
/** @type {StillJob[]} */
export const STILLS = [
  { id: "step-script", source: "step-script-blue", file: "step-script-blue" },
  { id: "step-footage", source: "step-footage", crop: "682:853:299:0" },
  { id: "step-motion", source: "step-motion", crop: "1080:1350:0:380" },
  { id: "step-captions", source: "podcast-economic-substance", at: 34.4, crop: "864:1080:108:460" },
  { id: "step-review", source: "step-review" },
  { id: "step-edit", source: "step-edit-blue", file: "step-edit-blue" },
];

// Output sizes. Landscape is capped at 1080p, portrait at 1080x1920, 4:5 at 1080x1350.
export const SIZES = {
  landscape: { full: [1920, 1080], preview: [960, 540], poster: [1280, 720] },
  portrait: { full: [1080, 1920], preview: [540, 960], poster: [720, 1280] },
  "4:5": { full: [1080, 1350], preview: [544, 680], poster: [720, 900] },
  still: [720, 900],
};

// Loudness target for every file with sound: integrated loudness within
// `tolerance` LU of `integrated`, true peak at or below `truePeakLimit` dBTP.
// `ceiling` is where the limiter starts; it moves down if AAC overshoots.
export const LOUDNESS = { integrated: -14, tolerance: 0.5, truePeakLimit: -1.5, ceiling: -2.5 };
