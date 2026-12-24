import { defineEventHandler, getCookie, setResponseHeader } from 'h3'
import { getVisitsDatabase, requireBrowserId, requireSameOrigin } from '../../utils/visits'

export default defineEventHandler(async (event) => {
  requireSameOrigin(event)
  const browserId = requireBrowserId(getCookie(event, 'scott_visit_browser'))
  const db = getVisitsDatabase(event)
  setResponseHeader(event, 'Cache-Control', 'no-store')

  const results = await db.batch([
    db.prepare("DELETE FROM visit_browsers WHERE last_counted <= unixepoch('now', '-24 months')"),
    db.prepare(`
      INSERT INTO visit_browsers (id, last_counted) VALUES (?, unixepoch('now'))
      ON CONFLICT(id) DO UPDATE SET last_counted = excluded.last_counted
      WHERE visit_browsers.last_counted <= excluded.last_counted - 43200
      RETURNING id
    `).bind(browserId),
  ])
  return { counted: results[1]!.results.length > 0 }
})
