<template>
  <footer class="mt-28 bg-dusk py-14 text-center text-white/80">
    <p class="h-display text-3xl text-white">Scott Patrick &ldquo;Tater Tot&rdquo; Hannah</p>
    <p class="mt-2 text-sm tracking-widest">{{ site.born }} &ndash; {{ site.died }}</p>
    <p class="mx-auto mt-6 max-w-md italic text-white/70">He never knew a stranger.</p>
    <p v-if="visitTotal" class="mt-6 text-xs text-white/70">Graveside visits: {{ visitTotal.visits.toLocaleString() }}</p>
    <p v-else-if="visitTotalError" class="mt-6 text-xs text-white/70">Graveside visit count is temporarily unavailable.</p>
    <nav aria-label="Footer navigation" class="mt-8 flex flex-wrap justify-center gap-6 text-sm">
      <NuxtLink to="/story" class="transition hover:text-white">His Story</NuxtLink><NuxtLink to="/videos" class="transition hover:text-white">Videos</NuxtLink><NuxtLink to="/photos" class="transition hover:text-white">Photos</NuxtLink><NuxtLink to="/social" class="transition hover:text-white">Social</NuxtLink>
      <NuxtLink to="/remembering" class="transition hover:text-white">Remembering</NuxtLink><NuxtLink to="/graveside" class="transition hover:text-white">Visit Scott</NuxtLink><NuxtLink to="/give-back" class="transition hover:text-white">Give Back</NuxtLink>
    </nav>
    <nav aria-label="Privacy" class="mt-6 flex flex-wrap justify-center gap-6 text-sm">
      <NuxtLink to="/privacy-policy" class="transition hover:text-white">Privacy Policy</NuxtLink>
      <NuxtLink to="/cookie-policy" class="transition hover:text-white">Cookie Policy</NuxtLink>
      <button type="button" class="cursor-pointer transition hover:text-white" @click="openCookiePreferences">Cookie Preferences</button>
    </nav>
    <p v-if="preferencesUnavailable" role="alert" class="mx-auto mt-4 max-w-md px-5 text-sm">
      Cookie preferences are unavailable. Please check your connection and reload the page.
    </p>
  </footer>
</template>
<script setup lang="ts">
import site from '~/data/site.json'

const preferencesUnavailable = ref(false)
const { data: visitTotal, error: visitTotalError } = await useFetch<{ visits: number }>('/api/visits', {
  key: 'qr-visit-total',
  server: false,
})

function openCookiePreferences() {
  if (typeof window.revisitCkyConsent !== 'function') {
    preferencesUnavailable.value = true
    return
  }
  preferencesUnavailable.value = false
  window.revisitCkyConsent()
}

declare global {
  interface Window {
    revisitCkyConsent?: () => void
  }
}
</script>
