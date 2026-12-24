import { clearVisitBrowserId, getPendingVisitRequest, getVisitBrowserId } from '~/utils/visitBrowser'

export default defineNuxtPlugin(() => {
  function removeIdentifier() {
    const browserId = getVisitBrowserId()
    if (!browserId) return
    clearVisitBrowserId()
    const pending = getPendingVisitRequest()
    void (async () => {
      if (pending) {
        await Promise.allSettled([pending])
      }
      await $fetch('/api/visits', { method: 'DELETE', headers: { 'x-visit-browser': browserId } })
    })().catch((error: unknown) => {
      console.error('Could not remove the visit counter identifier from the server.', error)
    })
  }

  document.addEventListener('cookieyes_consent_update', (event) => {
    const detail = (event as CustomEvent<{ rejected?: string[] }>).detail
    if (detail?.rejected?.includes('analytics')) removeIdentifier()
  })

  function checkExistingConsent() {
    const consent = window.getCkyConsent?.()
    if (consent?.isUserActionCompleted && consent.categories?.analytics === false) removeIdentifier()
  }
  document.addEventListener('cookieyes_banner_load', checkExistingConsent)
  checkExistingConsent()
})
