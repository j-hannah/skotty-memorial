// Review photos/videos before they go on the website. Nothing is deleted or moved.
//   npm run review -- "C:\Users\no1st\OneDrive\Pictures\Scotts_Icloud\iCloud_Photos"
// Finds likely duplicates and screenshots, opens a review page in your browser, and saves your
// choices to app/data/media-exclude.json (which `npm run photos` then respects).
// Options: --no-recurse  --skip=Name1,Name2  --threshold=5 (duplicate strictness, 0-12, lower = stricter)
//          --port=4173  --no-open  --rescan (ignore the cache)
import { readdir, mkdir, writeFile, access } from 'node:fs/promises'
import { createReadStream, readFileSync, statSync, existsSync } from 'node:fs'
import http from 'node:http'
import { createHash } from 'node:crypto'
import { join, extname, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import sharp from 'sharp'
import exifr from 'exifr'
import ffmpegPath from 'ffmpeg-static'

const run = promisify(execFile)
console.log(`review-media v1 on Node ${process.version}`)
process.on('uncaughtException', (e) => {
  if (e?.code === 'ERR_INVALID_STATE') return
  console.error(e); process.exit(1)
})

const args = process.argv.slice(2)
const opt = (n, d) => args.find(a => a.startsWith(`--${n}=`))?.split('=')[1] ?? d
const recurse = !args.includes('--no-recurse')
const threshold = Number(opt('threshold', 5))
const port = Number(opt('port', 4173))
const skips = args.filter(a => a.startsWith('--skip=')).flatMap(a => a.slice(7).split(','))
  .map(x => x.trim().replace(/\\/g, '/').replace(/^\/+|\/+$/g, '').toLowerCase()).filter(Boolean)
const src = args.find(a => !a.startsWith('--'))
if (!src) { console.error('Pass the media folder path.'); process.exit(1) }

const here = dirname(fileURLToPath(import.meta.url))
const photoExts = new Set(['.jpg', '.jpeg', '.png', '.webp'])
const videoExts = new Set(['.mp4', '.mov', '.m4v', '.avi', '.mkv', '.3gp', '.webm'])
const norm = rel => rel.replace(/\\/g, '/')
const exFile = 'app/data/media-exclude.json'
const reviewDir = 'review'
await mkdir(join(reviewDir, 'thumbs'), { recursive: true })

const isSkipped = (rel) => {
  const dirs = norm(rel).toLowerCase().split('/').slice(0, -1)
  if (!recurse && dirs.length) return true
  const d = dirs.join('/')
  return skips.some(s => s.includes('/') ? (d === s || d.startsWith(s + '/')) : dirs.includes(s))
}
const files = (await readdir(src, { recursive: true })).filter(f => !isSkipped(f))
const photos = files.filter(f => photoExts.has(extname(f).toLowerCase()))
const videos = files.filter(f => videoExts.has(extname(f).toLowerCase()))
console.log(`Scanning ${photos.length} photos and ${videos.length} videos (first run is slow; results are cached)`)

const cacheFile = join(reviewDir, 'cache.json')
let cache = {}
if (!args.includes('--rescan') && existsSync(cacheFile)) { try { cache = JSON.parse(readFileSync(cacheFile, 'utf8')) } catch {} }
const saveCache = () => writeFile(cacheFile, JSON.stringify(cache))
const idOf = rel => createHash('sha1').update(norm(rel)).digest('hex').slice(0, 12)

const SCREEN = new Set(['1170x2532', '1179x2556', '1284x2778', '1290x2796', '1242x2688', '1125x2436', '828x1792',
  '750x1334', '1242x2208', '640x1136', '1206x2622', '1320x2868', '1080x1920', '1080x2340', '1080x2400', '1440x3040', '2048x2732', '1668x2388', '1620x2160'])

async function analysePhoto(rel) {
  const full = join(src, rel)
  const st = statSync(full)
  const key = `${norm(rel)}|${st.size}|${st.mtimeMs}`
  const id = idOf(rel)
  const thumbPath = join(reviewDir, 'thumbs', id + '.webp')
  if (cache[key] && existsSync(thumbPath)) return cache[key]
  const buf = readFileSync(full)
  const base = () => sharp(buf, { failOn: 'none' }).rotate()
  const meta = await sharp(buf, { failOn: 'none' }).metadata()
  const swap = (meta.orientation ?? 1) >= 5
  const w = swap ? meta.height : meta.width, h = swap ? meta.width : meta.height
  const px = await base().greyscale().resize(9, 8, { fit: 'fill' }).raw().toBuffer()
  let bits = ''
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) bits += px[y * 9 + x] < px[y * 9 + x + 1] ? '1' : '0'
  await base().resize({ width: 360, height: 360, fit: 'inside' }).webp({ quality: 60 }).toFile(thumbPath)
  let make = '', date = ''
  try {
    const ex = await exifr.parse(buf, ['Make', 'Model', 'DateTimeOriginal', 'CreateDate'])
    make = ex?.Make ?? ''
    const d = ex?.DateTimeOriginal ?? ex?.CreateDate
    if (d) date = new Date(d).toISOString()
  } catch {}
  if (!date) date = st.mtime.toISOString()
  const r = { id, rel: norm(rel), kind: 'photo', w, h, bytes: st.size, date, make: !!make, ext: extname(rel).toLowerCase(), bits, thumb: `/thumbs/${id}.webp` }
  cache[key] = r
  return r
}

async function analyseVideo(rel) {
  const full = join(src, rel)
  const st = statSync(full)
  const key = `${norm(rel)}|${st.size}|${st.mtimeMs}`
  const id = idOf(rel)
  const thumbPath = join(reviewDir, 'thumbs', id + '.jpg')
  if (cache[key] && existsSync(thumbPath)) return cache[key]
  let ok = false
  if (ffmpegPath) {
    for (const pre of [['-ss', '1'], []]) {
      try { await run(ffmpegPath, ['-y', '-hide_banner', '-loglevel', 'error', ...pre, '-i', full, '-frames:v', '1', '-vf', 'scale=360:-2', thumbPath]); ok = existsSync(thumbPath); if (ok) break } catch {}
    }
  }
  const r = { id, rel: norm(rel), kind: 'video', w: 0, h: 0, bytes: st.size, date: st.mtime.toISOString(), ext: extname(rel).toLowerCase(), thumb: ok ? `/thumbs/${id}.jpg` : '' }
  cache[key] = r
  return r
}

async function pool(items, n, fn, label) {
  const out = new Array(items.length); let i = 0, done = 0
  await Promise.all(Array.from({ length: n }, async () => {
    while (i < items.length) {
      const k = i++
      try { out[k] = await fn(items[k]) } catch (e) { console.warn('skipped', items[k], e.message) }
      if (++done % 50 === 0) { console.log(`${label} ${done}/${items.length}`); if (done % 250 === 0) await saveCache() }
    }
  }))
  return out.filter(Boolean)
}

const P = await pool(photos, 4, analysePhoto, 'photos')
const V = await pool(videos, 2, analyseVideo, 'videos')
await saveCache()

// Duplicate groups: best-quality item leads; others within the threshold join its group (no chaining)
const hamming = (a, b) => { let d = 0; for (let i = 0; i < 64; i++) if (a[i] !== b[i]) d++; return d }
const quality = p => (p.w * p.h) + p.bytes / 1e9
P.sort((a, b) => quality(b) - quality(a))
const leaders = []
let gid = 0
for (const p of P) {
  const ratio = p.w / p.h
  const lead = leaders.find(l => Math.abs(l.w / l.h - ratio) < 0.04 && hamming(l.bits, p.bits) <= threshold)
  if (lead) { if (!lead.group) lead.group = ++gid; p.group = lead.group; p.dupOf = lead.rel }
  else leaders.push(p)
}
const bySize = new Map()
for (const v of V.sort((a, b) => a.rel.localeCompare(b.rel))) {
  const lead = bySize.get(v.bytes)
  if (lead) { if (!lead.group) lead.group = ++gid; v.group = lead.group; v.dupOf = lead.rel } else bySize.set(v.bytes, v)
}

const items = [...P, ...V].map(it => {
  const flags = []
  const isShot = it.kind === 'photo' && !it.make && (it.ext === '.png' || SCREEN.has(`${it.w}x${it.h}`) || SCREEN.has(`${it.h}x${it.w}`))
  if (isShot) flags.push('screenshot')
  if (it.kind === 'photo' && !it.make && !isShot) flags.push('nocamera')
  if (it.group) flags.push('duplicate')
  const { bits, make, ...rest } = it
  return { ...rest, flags, suggest: isShot || !!it.dupOf }
}).sort((a, b) => a.date.localeCompare(b.date))

let saved = { exclude: [], keep: [], excludeVideoIds: [] }
if (existsSync(exFile)) { try { saved = { exclude: [], keep: [], excludeVideoIds: [], ...JSON.parse(readFileSync(exFile, 'utf8')) } } catch {} }
const stats = { photos: P.length, videos: V.length, shots: items.filter(i => i.flags.includes('screenshot')).length, dups: items.filter(i => i.dupOf).length }
console.log(`Photos ${stats.photos}, videos ${stats.videos}; suggested screenshots ${stats.shots}, suggested duplicates ${stats.dups}`)

const byRel = new Map(items.map(i => [i.rel, i]))
const MIME = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.mp4': 'video/mp4', '.m4v': 'video/mp4', '.mov': 'video/quicktime', '.webm': 'video/webm' }
const send = (res, code, body, type = 'text/plain') => { res.writeHead(code, { 'Content-Type': type }); res.end(body) }

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x')
  try {
    if (url.pathname === '/') return send(res, 200, readFileSync(join(here, 'review.html')), 'text/html; charset=utf-8')
    if (url.pathname === '/data.json') return send(res, 200, JSON.stringify({ items, saved, stats, threshold }), 'application/json')
    if (url.pathname.startsWith('/thumbs/')) {
      const f = resolve(reviewDir, 'thumbs', url.pathname.slice(8).replace(/[^a-z0-9.]/gi, ''))
      if (!existsSync(f)) return send(res, 404, 'no')
      res.writeHead(200, { 'Content-Type': MIME[extname(f)] ?? 'image/jpeg', 'Cache-Control': 'max-age=3600' })
      return createReadStream(f).pipe(res)
    }
    if (url.pathname === '/orig') {
      const it = byRel.get(url.searchParams.get('p') ?? '')
      if (!it) return send(res, 404, 'no')
      const f = join(src, it.rel), size = statSync(f).size
      const type = MIME[it.ext] ?? 'application/octet-stream'
      const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range ?? '')
      if (m) {
        const start = m[1] ? Number(m[1]) : 0, end = m[2] ? Number(m[2]) : size - 1
        res.writeHead(206, { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': end - start + 1 })
        return createReadStream(f, { start, end }).pipe(res)
      }
      res.writeHead(200, { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Length': size })
      return createReadStream(f).pipe(res)
    }
    if (url.pathname === '/save' && req.method === 'POST') {
      let body = ''
      req.on('data', c => { body += c })
      req.on('end', async () => {
        try {
          const j = JSON.parse(body)
          const ok = r => typeof r === 'string' && byRel.has(r)
          const current = new Set(byRel.keys())
          const data = {
            ...saved,
            exclude: [...new Set([...(saved.exclude ?? []).filter(r => !current.has(r)), ...(j.exclude ?? []).filter(ok)])].sort(),
            keep: [...new Set([...(saved.keep ?? []).filter(r => !current.has(r)), ...(j.keep ?? []).filter(ok)])].sort(),
            excludeVideoIds: saved.excludeVideoIds ?? [],
          }
          await writeFile(exFile, JSON.stringify(data, null, 1))
          console.log(`Saved ${data.exclude.length} excluded to ${exFile}`)
          send(res, 200, JSON.stringify({ ok: true, count: data.exclude.length }), 'application/json')
        } catch (e) { send(res, 400, String(e.message)) }
      })
      return
    }
    send(res, 404, 'not found')
  } catch (e) { send(res, 500, String(e.message)) }
})
server.listen(port, '127.0.0.1', () => {
  const u = `http://localhost:${port}`
  console.log(`\nReview page ready: ${u}   (press Ctrl+C when finished)`)
  if (!args.includes('--no-open')) {
    if (process.platform === 'win32') execFile('cmd', ['/c', 'start', '', u])
    else execFile(process.platform === 'darwin' ? 'open' : 'xdg-open', [u], () => {})
  }
})
