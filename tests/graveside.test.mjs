import assert from 'node:assert/strict'
import { test } from 'node:test'

const origin = process.env.GRAVESIDE_TEST_ORIGIN ?? 'http://127.0.0.1:3217'
const url = new URL(origin)
if (!['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)) {
  throw new Error('Graveside tests may only run against a local server.')
}

test('the QR URL redirects to the graveside page with tracking intent', async () => {
  const response = await fetch(new URL('/visit', origin), { redirect: 'manual' })
  assert.equal(response.status, 302)
  const destination = new URL(response.headers.get('location'), origin)
  assert.equal(destination.pathname, '/graveside')
  assert.equal(destination.searchParams.get('from'), 'qr')

  const page = await fetch(destination)
  assert.equal(page.status, 200)
  const html = await page.text()
  assert.match(html, /Thank you for visiting Scott/)
  assert.match(html, /Greenlawn Cemetery/)
  assert.match(html, /findagrave\.com\/memorial\/247404853/)
})
