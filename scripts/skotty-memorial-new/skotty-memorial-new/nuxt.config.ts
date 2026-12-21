import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },
  vite: { plugins: [tailwindcss()] },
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
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
      { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400&family=Inter:wght@400;500;600&display=swap' }
    ]
  } }
})
