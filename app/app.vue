<script setup lang="ts">
useScriptGoogleTagManager({
  id: 'GTM-WS3F5WKT',
  trigger: 'onNuxtReady',
})

const siteUrl = 'https://www.scottphannah.com'
const route = useRoute()
const canonicalUrl = computed(() => new URL(route.path, siteUrl).href)
const socialImage = new URL('/photos/favs/scott-hannah-5.jpeg', siteUrl).href

useSeoMeta({
  ogUrl: canonicalUrl,
  ogSiteName: 'Scott P. Hannah Memorial',
  ogImage: socialImage,
  ogImageAlt: 'Scott Hannah standing outdoors in the snow.',
  ogImageType: 'image/jpeg',
  ogImageWidth: 1234,
  ogImageHeight: 1555,
  twitterCard: 'summary_large_image',
  twitterImage: socialImage,
  twitterImageAlt: 'Scott Hannah standing outdoors in the snow.',
})

useHead({
  link: [{ rel: 'canonical', href: canonicalUrl }],
})
</script>

<template>
  <div class="min-h-screen">
    <SiteHeader />
    <NuxtPage :transition="{ name: 'fade', mode: 'out-in' }" />
    <SiteFooter />
    <BackToTopButton />
  </div>
</template>
<style>
.fade-enter-active, .fade-leave-active { transition: opacity .25s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
