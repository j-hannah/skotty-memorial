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
  assert.match(html, /scan the QR code each time you visit/)
  assert.match(html, /help our family keep a simple count of visits/)
  assert.match(html, /If you\u2019d like, scan the QR code/)
  assert.doesNotMatch(html, /always optional|simply glad/)
  assert.match(html, /Greenlawn Cemetery/)
  assert.match(html, /findagrave\.com\/memorial\/247404853/)
})

test('direct visits show a general welcome and the story and timeline include his childhood and school activities', async () => {
  const [page, home, story] = await Promise.all([
    fetch(new URL('/graveside', origin)),
    fetch(new URL('/', origin)),
    fetch(new URL('/story', origin)),
  ])
  assert.equal(page.status, 200)
  const html = await page.text()
  assert.match(html, /<h1[^>]*>Visiting Scott<\/h1>/)
  assert.doesNotMatch(html, /Thank you for visiting Scott/)
  assert.doesNotMatch(html, /scan the QR code each time you visit/)
  assert.match(html, /born in Rome, New York, and moved with his family to Ohio on his fifth birthday/)
  assert.match(html, /spent about two years in Huber Heights before moving to South Charleston/)

  assert.equal(home.status, 200)
  const homeHtml = await home.text()
  assert.match(homeHtml, /Scott is laid to rest at Greenlawn Cemetery in South Charleston, Ohio/)
  assert.match(homeHtml, /href="\/graveside"[^>]*>Visiting Scott/)
  assert.match(homeHtml, /Moving to Ohio/)
  assert.match(homeHtml, /spends about two years in Huber Heights before moving to South Charleston/)
  assert.match(homeHtml, /Marching Band, choir, musicals, FCCLA/)
  assert.equal(story.status, 200)
  const storyHtml = await story.text()
  assert.match(storyHtml, /born October 1, 1994, in Rome, New York/)
  assert.match(storyHtml, /moved with his family to Ohio on his fifth birthday/)
  assert.match(storyHtml, /spent about two years in Huber Heights before moving to South Charleston/)
  assert.match(storyHtml, /sang in choir, took part in musicals/)
})
