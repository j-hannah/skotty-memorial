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

# 2. Import the iCloud photos AND videos (needs `npm install` first; videos are converted with ffmpeg, which can take a while)
npm run photos -- "C:\Users\no1st\OneDrive\Pictures\Scotts_Icloud\iCloud_Photos"

npm run dev
```
Adjust the old paths if your folders differ. `npm run generate` makes a static site.

## What came from the old site
- Obituary, tagline, timeline events, scholarship page (GoFundMe widget, 4-H Foundation), cancer journey page with Scott's own words and Vimeo video.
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
- YouTube `postingDate` values from the old data look off for some videos; dates are only shown for TikToks.

- Set `shareMemoryUrl` in `data/site.json` to a real email or form link.
- Videos are all approved; `data/memories.json` quotes still need each author's OK.

## Nuxt 4 notes
- Source lives in `app/` (pages, components, assets, data). `public/` and `scripts/` stay at the root. `~` points to `app/`.
- Tailwind CSS 4 is configured in `app/assets/css/main.css` (`@theme`) and loaded via `@tailwindcss/vite`; there is no tailwind.config file.
- The photo script now writes `app/data/photos.json`.
- To bump everything to the very latest releases: `npx npm-check-updates -u && npm install` (or `npx nuxt upgrade`).
