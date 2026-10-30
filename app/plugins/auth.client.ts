import { useUserSession } from '#imports'

export default defineNuxtPlugin(async () => {
  const { user, loggedIn, fetchUser, clearSession: clear } = useUserSession()

  // 1. INITIAL LOAD CHECK: Only fetch once if token exists and user is not hydrated
  if (loggedIn.value && !user.value) {
    await fetchUser()
  }

  // 2. GLOBAL API INTERCEPTOR
  const originalFetch = globalThis.$fetch
  globalThis.$fetch = async (request, options: any = {}) => {
    options.credentials = 'include'
    
    // Convert headers to a standard object if they aren't already
    const headers = { ...options.headers }
    headers['Accept'] = 'application/json'

    // Read token from cookie or localStorage fallback
    const authToken = useCookie('auth_token', { path: '/' })
    let tokenValue = authToken.value
    if (!tokenValue && typeof window !== 'undefined') {
      try { tokenValue = localStorage.getItem('tjtech_auth_token') } catch (e) {}
    }

    if (tokenValue && !headers['Authorization'] && !headers['authorization']) {
      headers['Authorization'] = `Bearer ${tokenValue}`
    }

    const xsrfToken = useCookie('XSRF-TOKEN')
    if (xsrfToken.value) {
      headers['X-XSRF-TOKEN'] = xsrfToken.value
    }

    options.headers = headers

    try {
      return await originalFetch(request, options)
    } catch (error: any) {
      const status = error.response?.status || error.statusCode
      const isAuthRoute = typeof window !== 'undefined' && (
        window.location.pathname.startsWith('/login') || 
        window.location.pathname.startsWith('/signup') || 
        window.location.pathname.startsWith('/auth')
      )
      
      // Only wipe session if the server explicitly rejected the bearer token (401) on a protected page
      if (status === 401 && !isAuthRoute && tokenValue) {
        const msg = error.response?._data?.message || ''
        if (!msg.toLowerCase().includes('email') && !msg.toLowerCase().includes('verify')) {
          console.warn('Session token rejected by backend. Clearing session...')
          authToken.value = null
          if (typeof window !== 'undefined') {
            try { localStorage.removeItem('tjtech_auth_token') } catch (e) {}
          }
          await clear()
        }
      }
      
      throw error
    }
  }
})
