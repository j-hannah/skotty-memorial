import { createError, getHeader, getRequestURL, type H3Event } from 'h3'

interface VisitStatement {
  bind(...values: string[]): VisitStatement
  first<T>(): Promise<T | null>
  run(): Promise<unknown>
}

interface VisitDatabase {
  prepare(query: string): VisitStatement
  batch(statements: VisitStatement[]): Promise<Array<{ results: unknown[] }>>
}

export function getVisitsDatabase(event: H3Event): VisitDatabase {
  const db = (event.context as typeof event.context & {
    cloudflare?: { env?: { VISITS_DB?: VisitDatabase } }
  }).cloudflare?.env?.VISITS_DB
  if (!db) {
    console.error('Visit counter is not configured. Bind VISITS_DB to the Worker.')
    throw createError({ statusCode: 503, statusMessage: 'The visit counter is unavailable.' })
  }
  return db
}

export function requireSameOrigin(event: H3Event) {
  const origin = getHeader(event, 'origin')
  if (!origin || origin !== getRequestURL(event).origin) {
    throw createError({ statusCode: 403, statusMessage: 'Invalid request origin.' })
  }
}

export function requireBrowserId(value: unknown): string {
  if (typeof value !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(value)) {
    throw createError({ statusCode: 400, statusMessage: 'A valid browser identifier is required.' })
  }
  return value
}
