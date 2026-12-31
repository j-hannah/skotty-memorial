import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

const seeds = JSON.parse(await readFile(new URL('../app/data/facebook-memories.json', import.meta.url), 'utf8'))
const source = JSON.parse(await readFile(new URL('../app/data/facebook-group-posts-2026-12-30.json', import.meta.url), 'utf8'))
const excludedPostingDates = [
  '2023-07-05',
  '2023-04-17',
  '2022-12-31',
  '2022-12-18',
  '2022-12-15',
  '2022-12-14',
  '2022-12-08',
  '2022-12-07',
  '2022-12-05',
]

test('memory seeds preserve complete source recollections and their posting dates without author metadata', () => {
  const ids = new Set()
  for (const memory of seeds) {
    const post = source.posts.find(post => (post.post_id ?? `group-position-${post.position}`) === memory.id)
    assert.ok(post, `Missing source for ${memory.id}`)
    assert.ok(!ids.has(memory.id), `Duplicate memory ${memory.id}`)
    ids.add(memory.id)
    assert.equal(memory.postedAt, post.date_iso)
    assert.doesNotMatch(memory.text, /See more/i)
    assert.ok(memory.text.trim())
    assert.deepEqual(Object.keys(memory).sort(), (memory.memoryDate
      ? ['id', 'memoryDate', 'postedAt', 'text']
      : ['id', 'postedAt', 'text']))

    const normalize = text => text
      .replace(/\n(?:October 4, 2022|July 5th, 2018)$/, '')
      .replace(/Scott Hannah/g, 'Scott')
      .replace(/Tyler Gregory/g, 'Tyler')
      .replace(/Shannon Nelson/g, 'Shannon')
      .replace(/Jasper Anthony/g, 'Jasper')
      .replace(/Nicole Harsh/g, 'Nicole')
      .replace(/\s+/g, ' ')
      .replace(/Tyler ,/g, 'Tyler,')
      .trim()
    assert.equal(normalize(memory.text), normalize(post.caption), `Changed recollection ${memory.id}`)
    for (const author of new Set(source.posts.map(post => post.author))) {
      if (author.includes(' ')) assert.ok(!memory.text.includes(author), `Full author name in ${memory.id}`)
    }
  }
})

test('explicit memory dates are retained as metadata but removed from story text, and vague dates are not guessed', () => {
  assert.equal(seeds.find(memory => memory.id === '830678538827842').memoryDate, '2022-10-04')
  assert.equal(seeds.find(memory => memory.id === '831901432038886').memoryDate, undefined)
  assert.doesNotMatch(seeds.find(memory => memory.id === '830678538827842').text, /October 4, 2022/)
})

test('memory seeds exclude year offsets from posting dates but retain fixed dates', () => {
  for (const memory of seeds) {
    assert.doesNotMatch(memory.text, /\byears?\s+ago\b/i, `Relative year reference in ${memory.id}`)
  }
  for (const id of ['790809166148113', '736392041589826', '643219327573765', '609872964241735']) {
    assert.ok(!seeds.some(memory => memory.id === id), `Relative-year memory ${id} is still published`)
  }
  assert.ok(seeds.some(memory => memory.id === '830678538827842'))
})

test('all memories shared on the excluded dates are removed without deleting source posts', () => {
  for (const date of excludedPostingDates) {
    assert.ok(!seeds.some(memory => memory.postedAt === date), `Memory shared on ${date} is still published`)
    assert.ok(source.posts.some(post => post.date_iso === date), `Source posts for ${date} were deleted`)
  }
})

test('memory seeds exclude recollections referring to accompanying photos, drawings, or videos', () => {
  const mediaDependentIds = [
    '1190346549527704',
    '860729515822744',
    '798280138734349',
    '731875068708190',
    '726280975934266',
    '638842521344779',
    '615440503684981',
    '614003553828676',
    '608502161045482',
    'group-position-442',
    '596111828951182',
  ]
  for (const id of mediaDependentIds) {
    assert.ok(!seeds.some(memory => memory.id === id), `Media-dependent memory ${id} is still published`)
  }
  assert.ok(seeds.some(memory => memory.id === '766192931943070'))
})

test('the memories page renders anonymous, dated seeds and keeps the submission form and news', async () => {
  const origin = new URL(process.env.MEMORIES_TEST_ORIGIN ?? 'http://127.0.0.1:3217')
  if (!['127.0.0.1', 'localhost', '[::1]'].includes(origin.hostname)) {
    throw new Error('Memory page tests may only run against a local server.')
  }
  const response = await fetch(new URL('/remembering', origin))
  assert.equal(response.status, 200)
  const html = await response.text()
  assert.equal((html.match(/<figure\b/g) ?? []).length, seeds.length)
  const memorySection = html.match(/<section\b[^>]*aria-labelledby="memories-heading"[^>]*>([\s\S]*?)<\/section>/)?.[1]
  assert.ok(memorySection)
  for (const date of excludedPostingDates) {
    assert.ok(!memorySection.includes(`datetime="${date}"`), `Excluded date ${date} is still rendered`)
  }
  assert.match(html, /Shared July 19, 2025/)
  assert.doesNotMatch(html, /Found treasure|Our first selfie|he drew me this picture|Jasper took this video/)
  assert.doesNotMatch(html, /\byears?\s+ago\b/i)
  assert.doesNotMatch(html, /Memory from|October 4, 2022|July 5(?:th)?, 2018/)
  assert.match(html, /Sort by date shared/)
  assert.match(html, /Share a memory of Scott/)
  assert.match(html, /id="share-memory"/)
  assert.ok(html.indexOf('id="share-memory"') < html.indexOf('<figure'), 'The share form should appear before the memories')
  assert.match(html, /In the news/)
  assert.doesNotMatch(html, /author_profile_url|Shared with Private group|Tracie O'Dell Hannah|Kara Marie/)
})
