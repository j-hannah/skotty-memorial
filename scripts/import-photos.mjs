// Imports photos AND videos from a folder into the site.
//   npm run photos -- "C:\Users\no1st\OneDrive\Pictures\Scotts_Icloud\iCloud_Photos"
// Options:
//   --no-exif            skip reading dates inside photos
//   --photos-only        only import photos
//   --videos-only        only import videos
//   --no-recurse         only look in the top folder, not subfolders
//   --skip=Name1,Name2   skip folders by name (anywhere) or by path relative to the media folder,
//                        e.g. --skip="Screenshots,2019\Trips" (can be repeated)
// Anything listed in app/data/media-exclude.json (made by `npm run review`) is left out.
import { readdir, mkdir, writeFile, access } from 'node:fs/promises'
import { readFileSync, statSync, existsSync } from 'node:fs'
import { join, extname, basename } from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import sharp from 'sharp'
import exifr from 'exifr'
import ffmpegPath from 'ffmpeg-static'

const run = promisify(execFile)
console.log(`import-media v6 on Node ${process.version}`)

// Node 25+ turns a leaked FileHandle into an uncaught error. Node has already closed it, so ignore it.
process.on('uncaughtException', (e) => {
  if (e?.code === 'ERR_INVALID_STATE') return
  console.error(e); process.exit(1)
})

const args = process.argv.slice(2)
const useExif = !args.includes('--no-exif')
const doPhotos = !args.includes('--videos-only')
const doVideos = !args.includes('--photos-only')
const recurse = !args.includes('--no-recurse')
const skips = args.filter(a => a.startsWith('--skip=')).flatMap(a => a.slice(7).split(','))
  .map(x => x.trim().replace(/\\/g, '/').replace(/^\/+|\/+$/g, '').toLowerCase()).filter(Boolean)
const src = args.find(a => !a.startsWith('--'))
if (!src) { console.error('Pass the media folder path.'); process.exit(1) }

const photoExts = new Set(['.jpg', '.jpeg', '.png', '.webp'])
const videoExts = new Set(['.mp4', '.mov', '.m4v', '.avi', '.mkv', '.3gp', '.webm'])
const exists = p => access(p).then(() => true, () => false)
const safe = rel => basename(rel, extname(rel)).replace(/[^a-z0-9_-]/gi, '_')
const norm = rel => rel.replace(/\\/g, '/')

let excluded = new Set()
const exFile = 'app/data/media-exclude.json'
if (existsSync(exFile)) {
  try { excluded = new Set((JSON.parse(readFileSync(exFile, 'utf8')).exclude ?? []).map(norm)) } catch (e) { console.warn('Could not read', exFile, e.message) }
}

const isSkipped = (rel) => {
  const parts = norm(rel).toLowerCase().split('/')
  const dirs = parts.slice(0, -1)
  if (!recurse && dirs.length) return true
  const dirPath = dirs.join('/')
  return skips.some(s => s.includes('/') ? (dirPath === s || dirPath.startsWith(s + '/')) : dirs.includes(s))
}
const everything = await readdir(src, { recursive: true })
const all = everything.filter(f => !isSkipped(f) && !excluded.has(norm(f)))
if (!recurse) console.log('Not entering subfolders')
if (skips.length) console.log(`Skipping folders: ${skips.join(', ')}`)
const hidden = everything.filter(f => excluded.has(norm(f)) && !isSkipped(f)).length
if (hidden) console.log(`Leaving out ${hidden} files listed in ${exFile}`)

const byExt = {}
for (const f of all) { const e = extname(f).toLowerCase() || '(none)'; byExt[e] = (byExt[e] || 0) + 1 }
console.log('File types in folder:', Object.entries(byExt).sort((a, b) => b[1] - a[1]).map(([e, n]) => `${e} ${n}`).join(', '))
const photoCount = doPhotos ? all.filter(f => photoExts.has(extname(f).toLowerCase())).length : 0
const videoCount = doVideos ? all.filter(f => videoExts.has(extname(f).toLowerCase())).length : 0
console.log(`Plan: ${photoCount} photos first, then ${videoCount} videos (videos take much longer)`)
const heic = all.filter(f => ['.heic', '.heif'].includes(extname(f).toLowerCase()))
if (heic.length) console.warn(`Skipping ${heic.length} HEIC/HEIF photos. Export them as JPEG first.`)

// ---------- Photos ----------
if (doPhotos) {
  const out = 'archived/photos'
  await mkdir(join(out, 'thumb'), { recursive: true })
  await mkdir(join(out, 'full'), { recursive: true })
  const files = all.filter(f => photoExts.has(extname(f).toLowerCase()))
  console.log(`Found ${files.length} photos`)
  const manifest = []
  let done = 0
  for (const rel of files) {
    const name = safe(rel) + '.webp'
    try {
      const full = join(src, rel)
      const buf = readFileSync(full)
      let date = ''
      try {
        if (!useExif) throw new Error('exif disabled')
        const meta = await exifr.parse(buf, ['DateTimeOriginal', 'CreateDate'])
        const d = meta?.DateTimeOriginal ?? meta?.CreateDate
        if (d) date = new Date(d).toISOString()
      } catch {}
      if (!date) date = statSync(full).mtime.toISOString()
      const img = sharp(buf, { failOn: 'none' }).rotate()
      const thumbnail = await img.clone().resize({ width: 600 }).webp({ quality: 75 }).toFile(join(out, 'thumb', name))
      await img.clone().resize({ width: 1800, withoutEnlargement: true }).webp({ quality: 82 }).toFile(join(out, 'full', name))
      manifest.push({
        file: name,
        thumb: `/archived/photos/thumb/${name}`,
        full: `/archived/photos/full/${name}`,
        width: thumbnail.width,
        height: thumbnail.height,
        date,
        alt: '',
      })
    } catch (e) {
      console.warn('skipped photo', rel, e.message)
    }
    if (++done % 25 === 0) console.log(`photos ${done}/${files.length}`)
  }
  manifest.sort((a, b) => (a.date < b.date ? -1 : 1))
  await writeFile('app/data/photos.json', JSON.stringify(manifest, null, 1))
  console.log(`Imported ${manifest.length} photos.`)
}

// ---------- Videos ----------
if (doVideos) {
  const files = all.filter(f => videoExts.has(extname(f).toLowerCase()))
  console.log(`Found ${files.length} videos`)
  if (files.length && !ffmpegPath) { console.error('ffmpeg-static is not installed. Run: npm install'); process.exit(1) }
  const vOut = 'public/videos/family'
  await mkdir(join(vOut, 'cover'), { recursive: true })
  const list = []
  let done = 0
  const t0 = Date.now()
  for (const rel of files) {
    const id = safe(rel)
    const mp4 = join(vOut, id + '.mp4')
    const cover = join(vOut, 'cover', id + '.jpg')
    console.log(`converting ${done + 1}/${files.length}: ${rel}`)
    try {
      const input = join(src, rel)
      let info = ''
      try { await run(ffmpegPath, ['-hide_banner', '-i', input]) } catch (e) { info = String(e.stderr || '') }
      const ct = info.match(/creation_time\s*:\s*(\S+)/)?.[1]
      const date = ct && !isNaN(Date.parse(ct)) ? new Date(ct) : statSync(input).mtime
      if (!(await exists(mp4))) {
        await run(ffmpegPath, ['-y', '-hide_banner', '-loglevel', 'error', '-i', input,
          '-vf', "scale=w='if(gt(iw,ih),min(1280,iw),min(720,iw))':h=-2",
          '-c:v', 'libx264', '-preset', 'medium', '-crf', '26', '-pix_fmt', 'yuv420p',
          '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', mp4], { maxBuffer: 1 << 26 })
      }
      if (!(await exists(cover))) {
        await run(ffmpegPath, ['-y', '-hide_banner', '-loglevel', 'error', '-ss', '1', '-i', mp4,
          '-frames:v', '1', '-vf', 'scale=640:-2', cover]).catch(() =>
          run(ffmpegPath, ['-y', '-hide_banner', '-loglevel', 'error', '-i', mp4, '-frames:v', '1', '-vf', 'scale=640:-2', cover]))
      }
      const m = await sharp(readFileSync(cover)).metadata()
      list.push({
        id, source: 'family', title: '', description: '',
        postingDate: Math.floor(date.getTime() / 1000),
        video: `/videos/family/${id}.mp4`, thumbnail: `/videos/family/cover/${id}.jpg`,
        category: 'Family', landscape: (m.width ?? 1) >= (m.height ?? 1)
      })
    } catch (e) {
      console.warn('skipped video', rel, String(e.stderr || e.message).slice(0, 300))
    }
    console.log(`videos ${++done}/${files.length}  ${rel}  (${((Date.now() - t0) / 60000).toFixed(1)} min elapsed)`)
  }
  list.sort((a, b) => b.postingDate - a.postingDate)
  await writeFile('app/data/family-videos.json', JSON.stringify(list, null, 1))
  console.log(`Imported ${list.length} videos.`)
}
