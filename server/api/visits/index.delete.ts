import { defineEventHandler, getHeader, setResponseHeader } from 'h3'
import { getVisitsDatabase, requireBrowserId, requireSameOrigin } from '../../utils/visits'

export default defineEventHandler(async (event) => {
  requireSameOrigin(event)
  const browserId = requireBrowserId(getHeader(event, 'x-visit-browser'))
  const db = getVisitsDatabase(event)
  await db.prepare('DELETE FROM visit_browsers WHERE id = ?').bind(browserId).run()
  setResponseHeader(event, 'Cache-Control', 'no-store')
  return { ok: true }
})
