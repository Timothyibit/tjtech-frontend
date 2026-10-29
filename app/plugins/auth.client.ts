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
      if (error.response && (error.response.status === 401 || error.response.status === 419)) {
        console.warn('Session expired. Wiping frontend state and redirecting...')
        
        // Wipe the stale auth_token cookie from the browser natively
        if (authToken.value) {
          authToken.value = null
        }
        await clear()
        window.location.href = '/login'
      }
      
      throw error
    }
  }
})
