import { unlink } from 'node:fs/promises'
import { resolve, sep } from 'node:path'

export async function omitExcludedAssets(publicDirectory, paths, directory) {
  const publicMedia = resolve(publicDirectory, directory)
  for (const relativePath of paths) {
    const path = resolve(publicMedia, relativePath)
    if (!path.startsWith(publicMedia + sep)) {
      throw new Error(`Excluded media path is outside public/${directory}: ${relativePath}`)
    }
    try {
      await unlink(path)
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
    }
  }
}
