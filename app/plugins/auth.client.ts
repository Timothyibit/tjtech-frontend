import { useUserSession } from '#imports'

export default defineNuxtPlugin(async () => {
  const { user, loggedIn, fetchUser, clear } = useUserSession()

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

    // THE FIX: Aggressively strip out old Bearer tokens. 
    // This forces Laravel to look at the secure session cookies instead of rejecting stale tokens.
    if (headers['Authorization']) {
      delete headers['Authorization']
    }
    if (headers['authorization']) {
      delete headers['authorization']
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
        
        // Also wipe the stale auth_token cookie from the browser natively
        const authToken = useCookie('auth_token')
        authToken.value = null

        await clear()
        window.location.href = '/login'
      }
      
      throw error
    }
  }
})