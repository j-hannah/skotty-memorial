import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const origin = process.env.VISIT_TEST_ORIGIN ?? 'http://127.0.0.1:8791'
const url = new URL(origin)
if (!['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)) {
  throw new Error('Visit counter tests may only run against a local Worker.')
}
const wrangler = fileURLToPath(new URL('../node_modules/wrangler/bin/wrangler.js', import.meta.url))

function setAge(id, seconds) {
  execFileSync(process.execPath, [
    wrangler, 'd1', 'execute', 'skotty-memorial-visits', '--local',
    '--command', `UPDATE visit_browsers SET last_counted = unixepoch('now') - ${seconds} WHERE id = '${id}'`,
  ], { stdio: 'pipe' })
}

function expireBrowser(id) {
  execFileSync(process.execPath, [
    wrangler, 'd1', 'execute', 'skotty-memorial-visits', '--local',
    '--command', `UPDATE visit_browsers SET last_counted = unixepoch('now', '-24 months', '-1 day') WHERE id = '${id}'`,
  ], { stdio: 'pipe' })
}

function browserTotal() {
  const output = execFileSync(process.execPath, [
    wrangler, 'd1', 'execute', 'skotty-memorial-visits', '--local', '--json',
    '--command', 'SELECT browsers FROM visit_totals WHERE id = 1',
  ], { encoding: 'utf8' })
  return JSON.parse(output)[0].results[0].browsers
}

function historyTotal() {
  const output = execFileSync(process.execPath, [
    wrangler, 'd1', 'execute', 'skotty-memorial-visits', '--local', '--json',
    '--command', 'SELECT COUNT(*) AS visits FROM visit_history',
  ], { encoding: 'utf8' })
  return JSON.parse(output)[0].results[0].visits
}

test('QR visits count once per 12 hours and reject invalid requests', async () => {
  const id = randomUUID()
  const headers = { origin, cookie: `scott_visit_browser=${id}` }
  const post = () => fetch(`${origin}/api/visits`, { method: 'POST', headers })
  try {
    const historyBefore = historyTotal()
    const responses = await Promise.all(Array.from({ length: 5 }, post))
    assert.ok(responses.every(response => response.status === 200))
    const results = await Promise.all(responses.map(response => response.json()))
    assert.equal(results.filter(result => result.counted).length, 1)
    assert.equal(historyTotal(), historyBefore + 1)

    setAge(id, 43140)
    const historyBeforeRepeat = historyTotal()
    assert.equal((await (await post()).json()).counted, false)
    assert.equal(historyTotal(), historyBeforeRepeat)
    setAge(id, 43200)
    const historyBeforeReturn = historyTotal()
    assert.equal((await (await post()).json()).counted, true)
    assert.equal(historyTotal(), historyBeforeReturn + 1)

    expireBrowser(id)
    const beforeExpiryVisit = browserTotal()
    assert.equal((await (await post()).json()).counted, true)
    assert.equal(browserTotal(), beforeExpiryVisit + 1)

    const badOrigin = await fetch(`${origin}/api/visits`, {
      method: 'POST', headers: { ...headers, origin: 'https://example.com' },
    })
    assert.equal(badOrigin.status, 403)
    const badId = await fetch(`${origin}/api/visits`, {
      method: 'POST', headers: { ...headers, cookie: 'scott_visit_browser=invalid' },
    })
    assert.equal(badId.status, 400)
    const totals = await (await fetch(`${origin}/api/visits`)).json()
    assert.deepEqual(Object.keys(totals), ['visits'])
  } finally {
    const deleted = await fetch(`${origin}/api/visits`, {
      method: 'DELETE', headers: { origin, 'x-visit-browser': id },
    })
    assert.equal(deleted.status, 200)
  }
})
