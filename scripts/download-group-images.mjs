import { createHash } from 'node:crypto'
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = fileURLToPath(new URL('../', import.meta.url))
const jsonPath = join(root, 'app', 'data', 'facebook-group-posts-2026-12-30.json')
const publicPath = '/photos/social/facebook-group/'
const outputDirectory = join(root, 'public', 'photos', 'social', 'facebook-group')
const extensions = { jpeg: 'jpg', png: 'png', webp: 'webp', gif: 'gif', avif: 'avif', heif: 'heif' }
const previewHosts = new Set(['i.ytimg.com', 'www.uticaod.com', 'pro.mcohio.org', 'www.preciousbloodsistersdayton.org'])
const maxBytes = 25 * 1024 * 1024
const data = JSON.parse(await readFile(jsonPath, 'utf8'))
const records = data.posts.flatMap(post => [post, ...(post.comments ?? [])])
const originals = new Map()
const downloaded = new Map()
const failures = []

for (const record of records) {
  if (!Array.isArray(record.images)) throw new Error('An image list is missing from a post or comment.')
  if (record.image_source_urls && record.image_source_urls.length !== record.images.length) {
    throw new Error('Original image URLs no longer align with the image list.')
  }
  const urls = record.image_source_urls ?? [...record.images]
  originals.set(record, urls)
  for (const [index, url] of urls.entries()) {
    const parsed = new URL(url)
    if (parsed.protocol !== 'https:' || !parsed.hostname.endsWith('.fbcdn.net')) {
      throw new Error(`Unexpected image origin: ${parsed.origin}`)
    }
    if (!downloaded.has(url)) downloaded.set(url, null)
    const current = record.images[index]
    if (current.startsWith(publicPath)) downloaded.set(url, current)
    else if (current !== url) throw new Error('An image reference has changed without a matching original URL.')
  }
}

await mkdir(outputDirectory, { recursive: true })

async function fetchImage(url) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(45_000) })
      if (!response.ok) {
        const error = new Error(`HTTP ${response.status}`)
        if (response.status === 403) {
          error.expiredProxy = (await response.text()).includes('URL signature expired')
        } else {
          await response.body?.cancel()
        }
        if (response.status !== 429 && response.status < 500) throw error
        if (attempt === 3) throw error
        console.warn(`Retry ${attempt}/2: ${error.message}`)
      } else {
        const chunks = []
        let bytes = 0
        for await (const chunk of response.body) {
          bytes += chunk.length
          if (bytes > maxBytes) throw new Error('Image exceeds the 25 MiB public asset limit.')
          chunks.push(chunk)
        }
        const buffer = Buffer.concat(chunks)
        const metadata = await sharp(buffer, { animated: true }).metadata()
        const extension = extensions[metadata.format]
        if (!extension || !metadata.width || !metadata.height) {
          throw new Error(`Unsupported or invalid image format: ${metadata.format}`)
        }
        return { buffer, extension }
      }
    } catch (error) {
      const retryable = error.name === 'TimeoutError' || error.name === 'AbortError' || error instanceof TypeError
      if (!retryable || attempt === 3) throw error
      console.warn(`Retry ${attempt}/2: ${error.message}`)
    }
    await new Promise(resolve => setTimeout(resolve, attempt * 1000))
  }
  throw new Error('Image download exhausted its attempts.')
}

async function download(url, existingPath) {
  if (existingPath) {
    if (!/^\/photos\/social\/facebook-group\/[a-f0-9]{20}\.[a-z]+$/.test(existingPath)) {
      throw new Error(`Unexpected local image path: ${existingPath}`)
    }
    try {
      const buffer = await readFile(join(outputDirectory, existingPath.slice(publicPath.length)))
      const metadata = await sharp(buffer, { animated: true }).metadata()
      if (!metadata.width || !metadata.height) throw new Error('Existing image is invalid.')
      return existingPath
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
      console.warn(`Restoring missing image: ${existingPath}`)
    }
  }
  let image
  try {
    image = await fetchImage(url)
  } catch (error) {
    const proxy = new URL(url)
    const original = proxy.searchParams.get('url')
    if (!error.expiredProxy || !proxy.hostname.startsWith('external-') || !original) throw error
    const source = new URL(original)
    if (source.protocol !== 'https:' || !previewHosts.has(source.hostname)) throw error
    console.warn(`Expired preview proxy; downloading its public original from ${source.hostname}.`)
    image = await fetchImage(source.href)
  }
  const { buffer, extension } = image
  const filename = `${createHash('sha256').update(url).digest('hex').slice(0, 20)}.${extension}`
  const destination = join(outputDirectory, filename)
  const temporary = `${destination}.part`
  try {
    await writeFile(temporary, buffer)
    await rename(temporary, destination)
  } finally {
    await rm(temporary, { force: true })
  }
  return `${publicPath}${filename}`
}

const queue = [...downloaded.entries()]
let next = 0
let completed = 0
console.log(`Archiving ${queue.length} unique images from ${data.posts.length} posts.`)
await Promise.all(Array.from({ length: Math.min(6, queue.length) }, async () => {
  while (next < queue.length) {
    const [url, existingPath] = queue[next++]
    try {
      downloaded.set(url, await download(url, existingPath))
    } catch (error) {
      downloaded.set(url, null)
      failures.push({ url, error: error.message })
      console.error(`Failed ${new URL(url).pathname}: ${error.message}`)
    }
    completed++
    if (completed % 25 === 0 || completed === queue.length) {
      console.log(`Processed ${completed}/${queue.length}; failures: ${failures.length}`)
    }
  }
}))

for (const record of records) {
  const urls = originals.get(record)
  if (!urls.length) continue
  record.image_source_urls = urls
  record.images = urls.map(url => downloaded.get(url) ?? url)
}
const temporaryJson = `${jsonPath}.part`
try {
  await writeFile(temporaryJson, `${JSON.stringify(data, null, 2)}\n`)
  await rename(temporaryJson, jsonPath)
} finally {
  await rm(temporaryJson, { force: true })
}
console.log(`Saved ${queue.length - failures.length} local images. Failed URLs remain remote and can be retried.`)
if (failures.length) process.exitCode = 1
