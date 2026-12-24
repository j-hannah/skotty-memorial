import { spawnSync } from 'node:child_process'
import { resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

function easternDate(timestamp) {
  const parts = Object.fromEntries(dateFormatter.formatToParts(timestamp * 1000).map(part => [part.type, part.value]))
  return `${parts.year.padStart(4, '0')}-${parts.month}-${parts.day}`
}

function midnightUtc(date) {
  const center = Date.parse(`${date}T12:00:00.000Z`) / 1000
  let low = center - 172800
  let high = center + 172800
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if (easternDate(middle) < date) low = middle + 1
    else high = middle
  }
  return low
}

export function easternDayRange(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < '1900-01-01' || date > '9998-12-31') {
    throw new Error('Provide a date between 1900-01-01 and 9998-12-31 in YYYY-MM-DD format.')
  }
  const parsed = new Date(`${date}T00:00:00.000Z`)
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new Error('Provide a valid calendar date in YYYY-MM-DD format.')
  }
  parsed.setUTCDate(parsed.getUTCDate() + 1)
  return { start: midnightUtc(date), end: midnightUtc(parsed.toISOString().slice(0, 10)) }
}

export function readDailyHistory(date, execute = spawnSync) {
  const { start, end } = easternDayRange(date)
  const wrangler = fileURLToPath(new URL('../node_modules/wrangler/bin/wrangler.js', import.meta.url))
  const query = `SELECT (SELECT COUNT(*) FROM visit_history WHERE counted_at >= ${start} AND counted_at < ${end}) AS visits, started_at FROM visit_history_settings WHERE id = 1`
  const command = execute(process.execPath, [
    wrangler, 'd1', 'execute', 'skotty-memorial-visits', '--remote', '--json', '--command', query,
  ], { encoding: 'utf8' })
  if (command.error) throw command.error
  if (command.status !== 0) throw new Error(command.stderr.trim() || `Wrangler exited with status ${command.status}.`)
  const result = JSON.parse(command.stdout)?.[0]?.results?.[0]
  if (!result || !Number.isSafeInteger(result.visits) || !Number.isSafeInteger(result.started_at)) {
    throw new Error('The visit-history query returned an unexpected result.')
  }
  return { ...result, start }
}

function main() {
  if (process.argv.length !== 3) throw new Error('Usage: npm run visits:day -- YYYY-MM-DD')
  const date = process.argv[2]
  const result = readDailyHistory(date)
  console.log(`${date} (Eastern Time): ${result.visits} recorded QR visit${result.visits === 1 ? '' : 's'}`)
  if (result.start < result.started_at) {
    const since = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York', dateStyle: 'medium', timeStyle: 'short',
    }).format(result.started_at * 1000)
    console.log(`History began ${since} Eastern Time; earlier counts are incomplete.`)
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    main()
  } catch (error) {
    console.error(error instanceof Error ? error.message : error)
    process.exitCode = 1
  }
}
