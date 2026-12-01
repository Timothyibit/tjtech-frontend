import { useUserSession, useCookie, useRuntimeConfig } from '#imports'

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const { getStoredToken, fetchUser } = useUserSession()

  // Global API Interceptor: attaches Bearer token & headers to all outbound requests
  const originalFetch = globalThis.$fetch
  globalThis.$fetch = (async (request: any, options: any = {}) => {
    const reqUrl = typeof request === 'string' ? request : ''
    const isBackendRequest = reqUrl.startsWith(config.public.apiBaseUrl as string)

    if (isBackendRequest) {
      options.credentials = 'include'
      const headers: Record<string, string> = { ...(options.headers || {}) }
      headers['Accept'] = headers['Accept'] || 'application/json'

      const tokenValue = getStoredToken()
      if (tokenValue && !headers['Authorization'] && !headers['authorization']) {
        headers['Authorization'] = `Bearer ${tokenValue}`
      }

      const xsrfToken = useCookie('XSRF-TOKEN')
      if (xsrfToken.value) {
        headers['X-XSRF-TOKEN'] = xsrfToken.value
      }

      options.headers = headers
    }

    return await originalFetch(request, options)
  }) as typeof globalThis.$fetch

  // Perform a single non-blocking verification on app boot if a token is stored
  if (import.meta.client && getStoredToken()) {
    void fetchUser()
  }
})
