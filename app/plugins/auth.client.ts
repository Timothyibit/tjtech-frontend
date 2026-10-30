import { useUserSession } from '#imports'

export default defineNuxtPlugin(async () => {
  const { user, loggedIn, fetchUser, clearSession: clear } = useUserSession()

  // 1. INITIAL LOAD CHECK 
  if (!loggedIn.value || !user.value) {
    await fetchUser()
  }

  // 2. GLOBAL API INTERCEPTOR
  const originalFetch = globalThis.$fetch
  globalThis.$fetch = async (request, options: any = {}) => {
    options.credentials = 'include'
    
    // Convert headers to a standard object if they aren't already
    const headers = { ...options.headers }
    headers['Accept'] = 'application/json'

    const authToken = useCookie('auth_token')
    if (authToken.value && !headers['Authorization'] && !headers['authorization']) {
      headers['Authorization'] = `Bearer ${authToken.value}`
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
      const isAuthRoute = window.location.pathname.startsWith('/login') || window.location.pathname.startsWith('/signup') || window.location.pathname.startsWith('/auth')
      
      // Only wipe session if the server explicitly rejected the bearer token (401) on a protected page
      if (status === 401 && !isAuthRoute && authToken.value) {
        // If the error message is just an unverified email (409 or specific message), do not kill the token
        const msg = error.response?._data?.message || ''
        if (!msg.toLowerCase().includes('email') && !msg.toLowerCase().includes('verify')) {
          console.warn('Session expired. Wiping frontend state and redirecting...')
          authToken.value = null
          await clear()
          window.location.href = '/login?error=session_expired'
        }
      }
      
      throw error
    }
  }
})
