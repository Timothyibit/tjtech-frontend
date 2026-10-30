import { useUserSession } from '#imports'

export default defineNuxtPlugin(() => {
  // Global API Interceptor: attaches Bearer token & headers to all outbound requests
  const originalFetch = globalThis.$fetch
  globalThis.$fetch = async (request, options: any = {}) => {
    options.credentials = 'include'
    
    // Standardize headers
    const headers = { ...options.headers }
    headers['Accept'] = 'application/json'

    // Look for bearer token in cookie or localStorage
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

    return await originalFetch(request, options)
  }
})
