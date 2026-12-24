<template>
  <main>
    <PageIntro
      eyebrow="Privacy"
      title="Cookie Policy"
      description="Learn about cookies used on this memorial website and how to manage your preferences."
    />
    <section class="wrap max-w-4xl py-14">
      <p v-if="status === 'loading'" role="status" class="text-ink/75">Loading the cookie policy&hellip;</p>
      <p v-else-if="status === 'error'" role="alert" class="text-ink/75">
        The cookie policy could not be loaded. Please check your connection and reload the page.
      </p>
      <p v-if="preferencesUnavailable" role="alert" class="mb-5 text-ink/75">
        Cookie preferences are unavailable. Please check your connection and reload the page.
      </p>
      <div ref="policyContainer" class="prose prose-lg max-w-none overflow-x-auto text-ink/75 prose-headings:font-display prose-headings:font-normal prose-headings:text-dusk prose-a:text-dusk"></div>
    </section>
  </main>
</template>

<script setup lang="ts">
useSeoMeta({
  title: 'Cookie Policy | Scott P. Hannah',
  description: 'Learn about cookies and manage your preferences on the Scott Hannah memorial website.',
})

const policyContainer = ref<HTMLElement | null>(null)
const status = ref<'loading' | 'loaded' | 'error'>('loading')
const preferencesUnavailable = ref(false)
let script: HTMLScriptElement | undefined
let observer: MutationObserver | undefined
let timeout: ReturnType<typeof setTimeout> | undefined

onMounted(() => {
  if (!policyContainer.value) return

  observer = new MutationObserver(() => {
    if (policyContainer.value?.querySelector('#cky-policy-container')) {
      const preferenceLink = policyContainer.value.querySelector('.cky-banner-element')
      if (preferenceLink) {
        const button = document.createElement('button')
        button.type = 'button'
        button.className = 'btn-ghost'
        button.textContent = preferenceLink.textContent
        button.addEventListener('click', () => {
          if (typeof window.revisitCkyConsent !== 'function') {
            preferencesUnavailable.value = true
            return
          }
          preferencesUnavailable.value = false
          window.revisitCkyConsent()
        })
        preferenceLink.replaceWith(button)
      }
      status.value = 'loaded'
      observer?.disconnect()
      clearTimeout(timeout)
    }
  })
  observer.observe(policyContainer.value, { childList: true, subtree: true })

  script = document.createElement('script')
  script.id = 'cky-cookie-policy'
  script.type = 'text/javascript'
  script.src = 'https://cdn-cookieyes.com/client_data/3face3a8183988bd265d898de31fb597/cookie-policy/script.js'
  script.setAttribute('title', 'false')
  script.onerror = () => {
    status.value = 'error'
    clearTimeout(timeout)
  }
  script.onload = () => {
    // CookieYes normally waits for window load, which may have already fired during client-side navigation.
    const handler = window.windowLoadHandler
    if (typeof handler !== 'function') {
      status.value = 'error'
      clearTimeout(timeout)
      return
    }
    window.removeEventListener('load', handler)
    if (!policyContainer.value?.querySelector('#cky-policy-container')) {
      void handler().catch((error: unknown) => {
        console.error('Failed to load the CookieYes cookie policy.', error)
        status.value = 'error'
        clearTimeout(timeout)
      })
    }
  }
  timeout = setTimeout(() => {
    status.value = 'error'
  }, 15000)
  policyContainer.value.appendChild(script)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  clearTimeout(timeout)
  if (window.windowLoadHandler) window.removeEventListener('load', window.windowLoadHandler)
  script?.remove()
})

declare global {
  interface Window {
    windowLoadHandler?: () => Promise<void>
  }
}
</script>
