import { createError, defineEventHandler, setResponseHeader } from 'h3'
import { getVisitsDatabase } from '../../utils/visits'

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  const db = getVisitsDatabase(event)
  const totals = await db.prepare('SELECT visits FROM visit_totals WHERE id = 1').first<{ visits: number }>()
  if (!totals) {
    console.error('Visit counter tables are missing their totals row.')
    throw createError({ statusCode: 503, statusMessage: 'The visit counter is unavailable.' })
  }
  return { visits: totals.visits }
})
