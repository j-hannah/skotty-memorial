import { createError, defineEventHandler, readBody, type H3Event } from 'h3'
import { renderMemoryMarkdown } from '~/utils/memoryMarkdown'

interface EmailBinding {
  send(message: {
    to: string
    from: string
    subject: string
    html: string
    text: string
  }): Promise<{ messageId: string }>
}

interface EmailEnvironment {
  SCOTT_MEMORY?: EmailBinding
  CLOUDFLARE_EMAIL_FROM?: string
  CLOUDFLARE_EMAIL_TO?: string
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    '\'': '&#39;',
  })[character]!)
}

function getEmailEnvironment(event: H3Event): EmailEnvironment {
  const cloudflareEnv = (event.context as typeof event.context & {
    cloudflare?: { env?: EmailEnvironment }
  }).cloudflare?.env
  const processEnv = (globalThis as typeof globalThis & {
    process?: { env?: EmailEnvironment }
  }).process?.env

  return { ...processEnv, ...cloudflareEnv }
}

export default defineEventHandler(async (event) => {
  const body: unknown = await readBody(event)
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw createError({ statusCode: 400, statusMessage: 'A memory is required.' })
  }

  const { name, memory } = body as Record<string, unknown>
  if (typeof memory !== 'string' || !memory.trim() || memory.trim().length > 5000) {
    throw createError({ statusCode: 400, statusMessage: 'Please enter a memory of up to 5,000 characters.' })
  }
  if (name !== undefined && (typeof name !== 'string' || name.trim().length > 100)) {
    throw createError({ statusCode: 400, statusMessage: 'Name must be 100 characters or fewer.' })
  }

  const cleanMemory = memory.trim()
  const cleanName = typeof name === 'string' ? name.trim() : ''
  const submittedAt = new Date().toISOString()
  const env = getEmailEnvironment(event)
  if (!env.SCOTT_MEMORY || !env.CLOUDFLARE_EMAIL_FROM || !env.CLOUDFLARE_EMAIL_TO) {
    console.error('Memory submission email is not configured. Check the SCOTT_MEMORY binding and email address variables.')
    throw createError({ statusCode: 503, statusMessage: 'Memory sharing is temporarily unavailable. Please try again later.' })
  }

  const sender = cleanName || 'Anonymous'
  const plainText = `A memory of Scott was submitted by ${sender}.\nSubmitted at (UTC): ${submittedAt}\n\n${cleanMemory}`
  const html = `<p>A memory of Scott was submitted by ${escapeHtml(sender)}.</p><p>Submitted at (UTC): <time datetime="${submittedAt}">${submittedAt}</time></p>${renderMemoryMarkdown(cleanMemory)}`

  try {
    await env.SCOTT_MEMORY.send({
      to: env.CLOUDFLARE_EMAIL_TO,
      from: env.CLOUDFLARE_EMAIL_FROM,
      subject: 'A memory of Scott was submitted',
      text: plainText,
      html,
    })
  } catch (error) {
    console.error('Failed to send a memory submission email.', error instanceof Error ? error.message : 'Unknown error')
    throw createError({ statusCode: 502, statusMessage: 'We could not send your memory right now. Please try again later.' })
  }

  return { ok: true }
})
