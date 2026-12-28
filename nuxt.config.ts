import mediaExclusions from './app/data/media-exclude.json'
import tailwindcss from '@tailwindcss/vite'

const buildEnv = (globalThis as typeof globalThis & {
  process: { env: Record<string, string | undefined> }
}).process.env
const excludedVideoPaths = mediaExclusions.exclude
  .filter(path => path.startsWith('tiktok/') && path.toLowerCase().endsWith('.mp4'))
  .map(path => `/videos/${path}`)

export default defineNuxtConfig({
  compatibilityDate: '2026-12-16',
  modules: ['@nuxt/scripts'],
  nitro: {
    preset: 'cloudflare_module',
  },
  runtimeConfig: {
    public: {
      turnstileSiteKey: buildEnv.NUXT_PUBLIC_TURNSTILE_SITE_KEY ?? '',
      omittedVideoPaths: [
        ...excludedVideoPaths,
        ...(buildEnv.NUXT_PUBLIC_OMITTED_VIDEO_PATHS?.split(',').filter(Boolean) ?? []),
      ],
      excludedVideoIds: mediaExclusions.excludeVideoIds ?? [],
    },
  },
  devtools: { enabled: true },
  vite: {
    plugins: [
      tailwindcss(),
      {
        name: 'remove-deprecated-css-sourcemap-option',
        config(config) {
          if (config.css) {
            delete config.css.devSourcemap
          }
          return {
            dev: {
              sourcemap: { css: false },
            },
          }
        },
      },
    ],
  },
  css: ['~/assets/css/main.css'],
  routeRules: { '/about': { redirect: '/story' }, '/no-bull': { redirect: '/story#no-bull' }, '/cancer-journey': { redirect: '/story#cancer' }, '/scholarship': { redirect: '/give-back' }, '/in-the-news': { redirect: '/remembering' }, '/memories': { redirect: '/remembering' }, '/gallery': { redirect: '/photos' } },
  app: { head: {
    htmlAttrs: { lang: 'en' },
    title: 'Scott P. Hannah | 1994 - 2022',
    meta: [
      { name: 'description', content: 'Loving son, brother, grandson, nephew, uncle and friend. A tribute to the life of Scott Patrick Hannah.' },
      { property: 'og:title', content: 'Scott P. Hannah | Forever in Our Hearts' },
      { property: 'og:type', content: 'website' }
    ],
    link: [
      { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico?v=3' },
      { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/scott-icon-32.png' },
      { rel: 'icon', type: 'image/png', sizes: '192x192', href: '/scott-icon-192.png' },
      { rel: 'icon', type: 'image/png', sizes: '512x512', href: '/scott-icon-512.png' },
      { rel: 'apple-touch-icon', sizes: '180x180', href: '/scott-apple-touch-icon.png' },
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
      { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400&family=Inter:wght@400;500;600&display=swap' }
    ]
  } }
})
