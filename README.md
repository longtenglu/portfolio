# portfolio

Lu Longteng's portfolio website: <https://longtenglu.vercel.app>

A static [Astro](https://astro.build) site in TypeScript. No server code, no
trackers, no analytics. Organized around Home plus three focused pages
(`/programmes`, `/video`, `/ai-projects`) and a public `/resume` page offering
both Programmes and communications and Marketing and content resumes.

## Edit the words

The copy lives in `src/content/`:

- `src/content/copy.ts`: home, programmes, video, AI projects, case studies and contact
- `src/content/publicity.ts`: print and publicity pieces on `/programmes`
- `src/content/resume.ts`: both public resume versions shown on `/resume`

## Local development

Needs Node 22.23.4 or newer, ffmpeg for the media pipeline and its tests,
poppler (`pdftotext`) for the resume PDF tests, and Chrome or Chromium for the
share image, icons and browser tests.

```sh
npm install
cp .env.example .env    # then fill in MEDIA_DIR and MEDIA_SOURCES
npm run dev             # http://localhost:4321
```

`npm run dev` serves `/media/*` from `MEDIA_DIR`, so the videos play locally
before they are uploaded. Run `export $(grep -v '^#' .env | xargs)` first, or
pass the variables inline.

Checks, browser tests and a production build:

```sh
npm run check           # astro check, plus type checks for scripts/ and tests/
npm test                # builds, checks the media pipeline, then drives local Chrome over dist/
                        # (set CHROME_PATH if needed)
npm run build           # static output in dist/
MEDIA_DIR=/path/to/media npm run preview   # serve dist/ like Vercel, with /media
```

## Media pipeline

Videos never go in this repo. `scripts/media/build-media.mjs` makes web
copies from the masters with ffmpeg, one job at a time:

- full copies: H.264 + AAC, faststart, at most 1920x1080 (landscape) or
  1080x1920 (portrait), loudness normalised to -14 LUFS (within half a LU)
  with the true peak at or below -1.5 dBTP
- AVIF posters
- 4 to 6 second muted hover previews
- the six production stills for "How a film gets made": one 4:5 AVIF each,
  cut from a frame of a film (`at`, in seconds) or from an image

Which videos, which seconds, the crop each card or still shows, and the
poster frames are in `scripts/media/videos.mjs`. The master file paths are not
in the repo: list them in a JSON file outside it (copy
`scripts/media/sources.example.json`).

```sh
MEDIA_DIR=/path/to/media MEDIA_SOURCES=/path/to/media-sources.json npm run media:build
# rebuild only some outputs:
... npm run media:build -- --only china-trip --force
```

It writes the files to `MEDIA_DIR` and the manifest the site reads to
`src/data/media.json`.

## Vercel Blob

Production media is served from Vercel Blob.

```sh
MEDIA_DIR=/path/to/media BLOB_READ_WRITE_TOKEN=... npm run media:upload -- --dry-run
MEDIA_DIR=/path/to/media BLOB_READ_WRITE_TOKEN=... npm run media:upload
```

Commit `src/data/media.json` and push so the deployed site plays from Blob.

## Deploy on Vercel

`vercel.json` adds an `X-Robots-Tag: noindex, nofollow` header to every
response. Each page also carries a `noindex, nofollow` meta tag, and
`robots.txt` disallows crawlers except link-preview bots (LinkedIn, Facebook,
Twitter, Slack) so the site stays shared by link only.

## The resumes

`/resume` offers both the Programmes and communications resume (default) and
the Marketing and content resume. Both PDFs in `public/resume/`
(`Lu-Longteng-Resume-Programmes.pdf` and `Lu-Longteng-Resume.pdf`) are
separately designed files generated outside this repo, email-only with no
phone number. The earlier surname-last addresses
(`/resume/Longteng-Lu-Resume.pdf` and `/resume/Longteng-Lu-Resume-Programmes.pdf`)
permanently redirect to them in `vercel.json`, so saved links keep working.

## The share image and icons

```sh
npm run build
npm run og:image      # writes public/og.png and dist/og.png
npm run icons         # renders public/apple-touch-icon.png and public/favicon.ico from public/favicon.svg
```

## Licences

Code in this repo is the owner's. Third-party pieces:

| What | Licence | Source |
| --- | --- | --- |
| Archivo (variable, self-hosted) | SIL Open Font License 1.1 | [Omnibus-Type/Archivo](https://github.com/Omnibus-Type/Archivo), via `@fontsource-variable/archivo` |
| Source Serif 4 (variable, self-hosted) | SIL Open Font License 1.1 | [adobe-fonts/source-serif](https://github.com/adobe-fonts/source-serif), via `@fontsource-variable/source-serif-4` |
| JetBrains Mono (variable, self-hosted) | SIL Open Font License 1.1 | [JetBrains/JetBrainsMono](https://github.com/JetBrains/JetBrainsMono), via `@fontsource-variable/jetbrains-mono` |
| Lenis (smooth scroll) | MIT | [darkroomengineering/lenis](https://github.com/darkroomengineering/lenis) |
