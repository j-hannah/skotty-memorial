<template>
  <HomePage />
</template>

<script setup lang="ts">
import HomePage from './index.vue'
import { getVisitBrowserId, setVisitBrowserId, trackVisitRequest } from '~/utils/visitBrowser'

useSeoMeta({ robots: 'noindex, nofollow' })

let recorded = false
let recording = false

async function recordVisit() {
  if (recorded || recording) return
  recording = true
  try {
    let browserId = getVisitBrowserId()
    if (!browserId) {
      browserId = crypto.randomUUID()
      setVisitBrowserId(browserId)
    }
    if (getVisitBrowserId() !== browserId) {
      throw new Error('The visit counter cookie could not be saved.')
    }
    const request = $fetch<{ counted: boolean }>('/api/visits', { method: 'POST' })
    trackVisitRequest(request)
    const result = await request
    recorded = true
    if (result.counted && window.getCkyConsent?.().categories?.analytics === true) {
      setVisitBrowserId(browserId)
    }
    if (result.counted) refreshNuxtData('qr-visit-total')
  } catch (error) {
    console.error('Could not record the QR visit.', error)
  } finally {
    recording = false
  }
}

function checkConsent() {
  const consent = window.getCkyConsent?.()
  if (consent?.isUserActionCompleted && consent.categories?.analytics === true) void recordVisit()
}

function onConsentUpdate(event: Event) {
  const detail = (event as CustomEvent<{ accepted?: string[] }>).detail
  if (detail?.accepted?.includes('analytics')) void recordVisit()
}

onMounted(() => {
  document.addEventListener('cookieyes_banner_load', checkConsent)
  document.addEventListener('cookieyes_consent_update', onConsentUpdate)
  checkConsent()
})

onBeforeUnmount(() => {
  document.removeEventListener('cookieyes_banner_load', checkConsent)
  document.removeEventListener('cookieyes_consent_update', onConsentUpdate)
})
</script>
