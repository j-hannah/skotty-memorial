import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readdir, readFile, rmdir, unlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { omitExcludedAssets } from '../scripts/omit-excluded-assets.mjs'

const dataDirectory = new URL('../app/data/', import.meta.url)
const readData = async name => JSON.parse(await readFile(new URL(`${name}.json`, dataDirectory), 'utf8'))
const names = /(?:[@#][a-z0-9_]*(?:davon|brogan|dbro)[a-z0-9_]*|\b(?:davon|brogan|dbro)\b)/i

test('site data contains no excluded names or handles', async () => {
  for (const file of await readdir(dataDirectory)) {
    if (!file.endsWith('.json')) continue
    const data = await readFile(new URL(file, dataDirectory), 'utf8')
    assert.doesNotMatch(data, names, file)
  }
})

test('identified media is excluded while photographer-credit photos remain', async () => {
  const [videos, exclusions, instagram] = await Promise.all([
    readData('videos'),
    readData('media-exclude'),
    readData('instagram-skottysqua-posts'),
  ])
  assert.ok(!videos.some(video => video.id === '6746982767742995717'))
  assert.ok(exclusions.excludeVideoIds.includes('6746982767742995717'))
  assert.ok(!instagram.posts.some(post => post.shortcode === 'CEQDd9CgJCD'))
  const retained = instagram.posts.find(post => post.shortcode === 'CATXVARgBMr')
  assert.ok(retained?.images.length)
  assert.match(retained.caption, /moldy pineapple/)
  assert.doesNotMatch(retained.caption, names)

  for (const name of ['facebook-posts-merged', 'facebook-photos-posted', 'facebook-photos-tagged', 'instagram-skottysqua-posts', 'instagram-scottyfilmsmedia-posts']) {
    const data = JSON.stringify(await readData(name))
    for (const photo of exclusions.excludeSocialAssets) {
      assert.ok(!data.includes(`/photos/${photo}`), `${name} still references an excluded image`)
    }
  }
})

test('deployment removes only excluded photo assets', async t => {
  const root = await mkdtemp(join(tmpdir(), 'memorial-media-test-'))
  const photos = join(root, 'photos')
  const excluded = join(photos, 'excluded.jpg')
  const retained = join(photos, 'retained.jpg')
  await mkdir(photos)
  t.after(async () => {
    for (const file of [excluded, retained]) {
      try {
        await unlink(file)
      } catch (error) {
        if (error.code !== 'ENOENT') throw error
      }
    }
    await rmdir(photos)
    await rmdir(root)
  })
  await writeFile(excluded, 'excluded')
  await writeFile(retained, 'retained')

  await omitExcludedAssets(root, ['excluded.jpg', 'missing.jpg'], 'photos')
  await assert.rejects(readFile(excluded), { code: 'ENOENT' })
  assert.equal(await readFile(retained, 'utf8'), 'retained')
  await assert.rejects(omitExcludedAssets(root, ['../retained.jpg'], 'photos'), /outside public/)
})
