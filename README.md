# skotty-memorial-new
Nuxt 4 + Tailwind CSS 4 memorial site for Scott "Scotty" Hannah. Replaces the Next.js "Spotlight" (Tailwind UI) based `skotty-memorial`.

## Setup (PowerShell)
```
cd C:\code\skotty-memorial-new
# Node 20.19+ required
npm install

# 1. Bring over the old site's media (videos, TikTok MP4s, covers, home photos)
Copy-Item C:\code\skotty-memorial\public\videos -Destination public\videos -Recurse
New-Item -ItemType Directory -Force public\images | Out-Null
Copy-Item C:\code\skotty-memorial\src\media\images\life -Destination public\images\life -Recurse
Copy-Item C:\code\skotty-memorial\src\media\images\sunshine.png public\images\

# 2. Import the iCloud photos
npm run photos -- "C:\Users\no1st\OneDrive\Pictures\Scotts_Icloud\iCloud_Photos"

npm run dev
```
Adjust the old paths if your folders differ. `npm run generate` makes a static site.

Run `npm run typecheck` to check the app, server, shared code, and Nuxt configuration.

## Deploy to Cloudflare

Authenticate Wrangler with `npx wrangler login`, then run:

```
npm run deploy
```

To enable memory submissions, configure the Worker with these environment variables (and in your local environment when testing):

- `CLOUDFLARE_EMAIL_FROM`
- `CLOUDFLARE_EMAIL_TO`
- `NUXT_PUBLIC_TURNSTILE_SITE_KEY`
- `TURNSTILE_SECRET`
- `TURNSTILE_HOSTNAMES`

The `SCOTT_MEMORY` send binding and production sender and destination variables are declared in `wrangler.jsonc`. The sender and destination must be verified addresses on your Cloudflare account. Submissions are emailed for manual review; they are not published automatically.

Use the existing Turnstile widget site key in `NUXT_PUBLIC_TURNSTILE_SITE_KEY` for local builds and in the build environment for deployments. Set `TURNSTILE_SECRET` safely on the Worker.

Use your approved canonical Wrangler executable to set `TURNSTILE_SECRET` on the `skotty-memorial` Worker binding. Set `TURNSTILE_HOSTNAMES` to the deployment-specific frontend hostnames.

The deploy script builds the app, includes referenced MP4s from `public/videos` and the old site's video folder, removes generated static assets larger than 25 MiB, and deploys with Wrangler. Oversized videos are also hidden from the deployed video lists.

## Analytics

The Google tag detected by Analytics (`GTM-WS3F5WKT`) is loaded globally through the `@nuxt/scripts` Google Tag Manager provider. Configure its Analytics destination in Google's tag settings; enable history-based page changes for client-side navigation.

The script searches `public/videos` and, by default, the sibling `..\skotty-memorial\public\videos` folder for the old site's TikTok videos. Set `LEGACY_VIDEO_DIR` if that folder is elsewhere.

Video removals are tracked in `app/data/media-exclude.json`. TikTok file paths are preselected by `npm run review` when reviewing `public/videos`; excluded video IDs also stay hidden from the site and are preserved when the review is saved.
The three family videos larger than Cloudflare's 25 MiB asset limit are stored under `archived/videos/family` and excluded from deployment.

## What came from the old site
- Obituary, tagline, timeline events, scholarship and giving page, cancer journey page with Scott's own words and Vimeo video.
- 190 videos (182 TikTok @skottyboyy, 8 YouTube) plus more YouTube videos, with the TikTok/YouTube filter and previous/next modal.

## Changed on purpose
- Rebuilt in Nuxt; no Tailwind UI template code is copied, so the Tailwind UI license does not apply.
- Home page now says 1994-2022 (the old site said 1993).
- Smartlook session recording was NOT carried over. Add it back only if you want it.
- Template leftovers (fake resume, newsletter form, Spencer Sharp text) were dropped.

## Site map
Home, His Story (chapters: growing up, NO BULL, creative, cancer journey, family), Videos (tabs), Photos, Remembering (memories + news), Give Back (scholarship). Old URLs redirect.

## To confirm
- College graduation (May 26, 2017) confirmed; add the school name if you want it shown.
- The scholarship page says "found murdered" (the family's own words). Edit `pages/scholarship.vue` if you want softer wording.
- `data/memories.json` quotes are unapproved by default; get each person's okay.
- Submission emails include an ISO UTC `submittedAt` timestamp. Copy it into an approved memory entry to display its submission time and sort approved memories newest first.
- Memory submissions use a WYSIWYG editor with bold, italic, underline, headings, lists, block quotes, and dividers. Existing links are preserved, but there is no link-insertion control. Images, tables, and raw HTML are not supported.
- YouTube `postingDate` values from the old data look off for some videos; dates are only shown for TikToks.

- Set `shareMemoryUrl` in `data/site.json` to a real email or form link.
- Videos are all approved; `data/memories.json` quotes still need each author's OK.

## Nuxt 4 notes
- Source lives in `app/` (pages, components, assets, data). `public/` and `scripts/` stay at the root. `~` points to `app/`.
- Tailwind CSS 4 is configured in `app/assets/css/main.css` (`@theme`) and loaded via `@tailwindcss/vite`; there is no tailwind.config file.
- The Photos page shows the collected Facebook and Instagram photo archives. Personal iCloud photos imported by `npm run photos` are kept under `archived/photos` and are not deployed.
- The photo import script writes its metadata to `app/data/photos.json`; generated archive image paths are under `/archived/photos`.
- To bump everything to the very latest releases: `npx npm-check-updates -u && npm install` (or `npx nuxt upgrade`).
