export const visitCookieName = 'scott_visit_browser'

let pendingVisit: Promise<unknown> | undefined

export function trackVisitRequest(request: Promise<unknown>) {
  pendingVisit = request
  const clearPending = () => {
    if (pendingVisit === request) pendingVisit = undefined
  }
  void request.then(clearPending, clearPending)
}

export function getPendingVisitRequest() {
  return pendingVisit
}

export function getVisitBrowserId(): string | undefined {
  return document.cookie.split('; ').find(cookie => cookie.startsWith(`${visitCookieName}=`))?.slice(visitCookieName.length + 1)
}

export function setVisitBrowserId(id: string) {
  const expires = new Date()
  expires.setUTCFullYear(expires.getUTCFullYear() + 2)
  document.cookie = `${visitCookieName}=${id}; expires=${expires.toUTCString()}; path=/; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`
}

export function clearVisitBrowserId() {
  document.cookie = `${visitCookieName}=; Max-Age=0; path=/; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`
}

declare global {
  interface Window {
    getCkyConsent?: () => {
      categories?: { analytics?: boolean }
      isUserActionCompleted?: boolean
    }
  }
}
