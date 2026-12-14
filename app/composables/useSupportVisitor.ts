export function useSupportVisitor() {
  const { getStoredToken } = useUserSession()

  const readCookieVisitor = (): string => {
    if (!import.meta.client) return ''
    try {
      const match = document.cookie.match(/(?:^|;\s*)tj_support_sid=([^;]*)/)
      return match?.[1] ? decodeURIComponent(match[1]) : ''
    } catch {
      return ''
    }
  }

  const getVisitorId = (): string => {
    if (!import.meta.client) return ''
    try {
      let id = localStorage.getItem('tj_support_sid') || ''
      if (!id || id.length < 8) {
        const fromCookie = readCookieVisitor()
        id = (fromCookie && fromCookie.length >= 8) ? fromCookie : crypto.randomUUID()
        localStorage.setItem('tj_support_sid', id)
      }
      if (!readCookieVisitor()) {
        const isHttps = window.location.protocol === 'https:'
        document.cookie = `tj_support_sid=${encodeURIComponent(id)}; Path=/; Max-Age=2592000; SameSite=${isHttps ? 'None; Secure' : 'Lax'}`
      }
      return id
    } catch {
      return readCookieVisitor()
    }
  }

  const getSupportHeaders = (): Record<string, string> => {
    const headers: Record<string, string> = {
      Accept: 'application/json'
    }
    const visitorId = getVisitorId()
    if (visitorId) {
      headers['x-support-visitor'] = visitorId
    }
    const token = getStoredToken()
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }
    return headers
  }

  return {
    getVisitorId,
    getSupportHeaders
  }
}
