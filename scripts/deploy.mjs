import { spawn } from 'node:child_process'
import { access, copyFile, mkdir, readFile, readdir, stat, unlink } from 'node:fs/promises'
import { constants } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const localVideos = join(root, 'public', 'videos')
const legacyVideos = process.env.LEGACY_VIDEO_DIR
  ? resolve(root, process.env.LEGACY_VIDEO_DIR)
  : resolve(root, '..', 'skotty-memorial', 'public', 'videos')
const maxAssetBytes = 25 * 1024 * 1024
function run(command, args, envOverrides = {}) {
  return new Promise((resolveRun, rejectRun) => {
    const windows = process.platform === 'win32'
    const executable = windows ? (process.env.ComSpec || 'cmd.exe') : command
    const commandArgs = windows
      ? ['/d', '/s', '/c', `${command}.cmd ${args.map((value) => {
        const escaped = value.replace(/"/g, '""')
        return /[\s&|<>^()]/.test(value) ? `"${escaped}"` : escaped
      }).join(' ')}`]
      : args
    const env = { ...process.env, ...envOverrides }
    if (command === 'npx' && args[0] === 'wrangler') {
      env.WRANGLER_HIDE_BANNER = 'true'
    }
    const child = spawn(executable, commandArgs, { cwd: root, stdio: 'inherit', env })
    child.once('error', rejectRun)
    child.once('exit', (code) => {
      if (code === 0) resolveRun()
      else rejectRun(new Error(`${command} ${args.join(' ')} failed with exit code ${code}`))
    })
  })
}

async function exists(path) {
  try {
    await access(path, constants.F_OK)
    return true
  } catch (error) {
    if (error.code === 'ENOENT') return false
    throw error
  }
}

async function walkMp4Files(directory) {
  if (!(await exists(directory))) return []
  const files = []
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) {
      files.push(...await walkMp4Files(path))
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.mp4')) {
      files.push(path)
    }
  }
  return files
}

async function collectVideos() {
  const filesByKey = new Map()
  for (const directory of [localVideos, legacyVideos]) {
    for (const path of await walkMp4Files(directory)) {
      const key = `videos/${relative(directory, path).split(sep).join('/')}`
      if (!filesByKey.has(key)) filesByKey.set(key, path)
    }
  }

  const manifests = ['app/data/videos.json', 'app/data/family-videos.json']
  const mediaExclusions = JSON.parse(await readFile(join(root, 'app/data/media-exclude.json'), 'utf8'))
  const excludedVideoIds = new Set(mediaExclusions.excludeVideoIds ?? [])
  const excludedVideoPaths = new Set(
    (mediaExclusions.exclude ?? []).filter(path => path.startsWith('tiktok/')),
  )
  const references = new Set()
  for (const manifest of manifests) {
    const entries = JSON.parse(await readFile(join(root, manifest), 'utf8'))
    for (const entry of entries) {
      if (typeof entry.video === 'string' && entry.video.startsWith('/videos/') && entry.video.toLowerCase().endsWith('.mp4')) {
        const videoPath = entry.video.slice('/videos/'.length)
        if (excludedVideoIds.has(entry.id) || excludedVideoPaths.has(videoPath)) {
          excludedVideoPaths.add(videoPath)
          if (typeof entry.thumbnail === 'string' && entry.thumbnail.startsWith('/videos/')) {
            excludedVideoPaths.add(entry.thumbnail.slice('/videos/'.length))
          }
          continue
        }
        references.add(entry.video.slice(1))
      }
    }
  }

  const missing = [...references].filter(key => !filesByKey.has(key))
  if (missing.length) {
    throw new Error(`Missing ${missing.length} video file(s) referenced by app data:\n${missing.slice(0, 10).join('\n')}`)
  }
  const videos = []
  const omitted = []
  for (const key of references) {
    const path = filesByKey.get(key)
    if (!path) continue
    const video = { key, path }
    if ((await stat(path)).size > maxAssetBytes) omitted.push(video)
    else videos.push(video)
  }
  if (!videos.length && !omitted.length) throw new Error('No referenced MP4 video files found.')
  return { videos, omitted, excludedAssetPaths: [...excludedVideoPaths] }
}

async function stageVideos(videos) {
  const publicDirectory = join(root, '.output', 'public')
  for (const video of videos) {
    const destination = join(publicDirectory, video.key)
    await mkdir(dirname(destination), { recursive: true })
    await copyFile(video.path, destination)
  }
}

async function omitExcludedAssets(paths) {
  const publicVideos = join(root, '.output', 'public', 'videos')
  for (const relativePath of paths) {
    const path = resolve(publicVideos, relativePath)
    if (!path.startsWith(publicVideos + sep)) {
      throw new Error(`Excluded media path is outside public/videos: ${relativePath}`)
    }
    if (await exists(path)) await unlink(path)
  }
}

async function skipOversizedAssets() {
  const publicDirectory = join(root, '.output', 'public')
  if (!(await exists(publicDirectory))) {
    throw new Error('Nuxt build did not produce .output/public.')
  }

  const skipped = []
  async function walk(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name)
      if (entry.isDirectory()) {
        await walk(path)
      } else if (entry.isFile()) {
        const info = await stat(path)
        if (info.size > maxAssetBytes) {
          await unlink(path)
          skipped.push({ path, size: info.size })
        }
      }
    }
  }
  await walk(publicDirectory)

  if (skipped.length) {
    console.log(`Skipped ${skipped.length} asset(s) larger than 25 MiB:`)
    for (const { path, size } of skipped) {
      console.log(`  ${relative(root, path)} (${(size / 1024 / 1024).toFixed(1)} MiB)`)
    }
  }
}

try {
  const dryRun = process.argv.includes('--dry-run')
  const { videos, omitted, excludedAssetPaths } = await collectVideos()
  const omittedVideoPaths = omitted.map(video => `/${video.key}`).join(',')
  console.log(`Building app with ${videos.length} videos; ${omitted.length} oversized video(s) will be skipped.`)
  await run('npm', ['run', 'build'], {
    NUXT_PUBLIC_OMITTED_VIDEO_PATHS: omittedVideoPaths,
  })
  await stageVideos(videos)
  await omitExcludedAssets(excludedAssetPaths)
  await skipOversizedAssets()

  if (dryRun) {
    await run('npx', ['wrangler', 'deploy', '--dry-run', '--no-autoconfig'])
    console.log('Dry run complete; skipped live deployment.')
  } else {
    console.log('Deploying Worker...')
    await run('npx', ['wrangler', 'deploy', '--no-autoconfig'])
  }
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
