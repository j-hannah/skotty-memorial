import assert from 'node:assert/strict'
import { test } from 'node:test'
import { easternDayRange, readDailyHistory } from '../scripts/qr-visits.mjs'

test('Eastern day boundaries account for daylight-saving changes', () => {
  for (const [day, start, end] of [
    ['2026-01-15', '2026-01-15T05:00:00Z', '2026-01-16T05:00:00Z'],
    ['2026-07-15', '2026-07-15T04:00:00Z', '2026-07-16T04:00:00Z'],
    ['2026-03-08', '2026-03-08T05:00:00Z', '2026-03-09T04:00:00Z'],
    ['2026-11-01', '2026-11-01T04:00:00Z', '2026-11-02T05:00:00Z'],
  ]) {
    assert.deepEqual(easternDayRange(day), { start: Date.parse(start) / 1000, end: Date.parse(end) / 1000 })
  }
})

test('invalid dates are rejected', () => {
  for (const day of ['2026-02-29', '2026-13-01', '2026-1-01', 'not-a-date']) {
    assert.throws(() => easternDayRange(day))
  }
})

test('daily query uses the Eastern day bounds and returns the recorded count', () => {
  const result = readDailyHistory('2026-03-08', (command, args) => {
    assert.equal(command, process.execPath)
    assert.ok(args.includes('--remote'))
    assert.match(args.at(-1), /counted_at >= 1772946000 AND counted_at < 1773028800/)
    return { status: 0, stdout: JSON.stringify([{ results: [{ visits: 3, started_at: 1700000000 }] }]) }
  })
  assert.deepEqual(result, { visits: 3, started_at: 1700000000, start: 1772946000 })
})

test('daily query reports database failures', () => {
  assert.throws(
    () => readDailyHistory('2026-03-08', () => ({ status: 1, stderr: 'Database unavailable' })),
    /Database unavailable/,
  )
})
