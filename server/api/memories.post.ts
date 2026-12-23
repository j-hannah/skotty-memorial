import { createError, defineEventHandler, getHeader, readBody, type H3Event } from 'h3'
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
  TURNSTILE_SECRET?: string
  TURNSTILE_HOSTNAMES?: string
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

  const { name, memory, turnstileToken } = body as Record<string, unknown>
  if (typeof memory !== 'string' || !memory.trim() || memory.trim().length > 5000) {
    throw createError({ statusCode: 400, statusMessage: 'Please enter a memory of up to 5,000 characters.' })
  }
  if (name !== undefined && (typeof name !== 'string' || name.trim().length > 100)) {
    throw createError({ statusCode: 400, statusMessage: 'Name must be 100 characters or fewer.' })
  }
  if (typeof turnstileToken !== 'string' || !turnstileToken) {
    throw createError({ statusCode: 400, statusMessage: 'Please complete verification before sending.' })
  }

  const cleanMemory = memory.trim()
  const cleanName = typeof name === 'string' ? name.trim() : ''
  const submittedAt = new Date().toISOString()
  const env = getEmailEnvironment(event)
  if (!env.TURNSTILE_SECRET) {
    console.error('Turnstile is not configured. Set TURNSTILE_SECRET.')
    throw createError({ statusCode: 503, statusMessage: 'Memory sharing is temporarily unavailable. Please try again later.' })
  }
  const expectedHostnames = new Set(
    (env.TURNSTILE_HOSTNAMES ?? '')
      .split(',')
      .map(hostname => hostname.trim())
      .filter(Boolean),
  )
  if (expectedHostnames.size === 0) {
    console.error('Turnstile is not configured. Set TURNSTILE_HOSTNAMES.')
    throw createError({ statusCode: 503, statusMessage: 'Memory sharing is temporarily unavailable. Please try again later.' })
  }

  const remoteip = getHeader(event, 'cf-connecting-ip') || getHeader(event, 'x-forwarded-for') || undefined
  let turnstileResult: { success?: boolean, action?: string, hostname?: string } | undefined
  try {
    const verification = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        secret: env.TURNSTILE_SECRET,
        response: turnstileToken,
        remoteip,
      }),
    })
    turnstileResult = await verification.json() as { success?: boolean, action?: string, hostname?: string }
  } catch (error) {
    console.error('Failed to validate the Turnstile token.', error instanceof Error ? error.message : 'Unknown error')
    throw createError({ statusCode: 502, statusMessage: 'We could not verify your memory right now. Please try again.' })
  }
  if (
    !turnstileResult.success
    || turnstileResult.action !== 'memory_submit'
    || typeof turnstileResult.hostname !== 'string'
    || !expectedHostnames.has(turnstileResult.hostname)
  ) {
    throw createError({ statusCode: 403, statusMessage: 'Verification failed. Please refresh and try again.' })
  }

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
