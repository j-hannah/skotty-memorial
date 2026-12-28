import { readFile, stat } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { omitExcludedAssets } from './omit-excluded-assets.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const publicDirectory = join(root, '.output', 'public')
const exclusions = JSON.parse(await readFile(join(root, 'app', 'data', 'media-exclude.json'), 'utf8'))

if (!(await stat(publicDirectory)).isDirectory()) throw new Error('Nuxt did not produce .output/public.')
await omitExcludedAssets(publicDirectory, exclusions.exclude.filter(path => path.startsWith('tiktok/')), 'videos')
await omitExcludedAssets(publicDirectory, exclusions.excludeSocialAssets ?? [], 'photos')
