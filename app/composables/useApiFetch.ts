import type { UseFetchOptions } from 'nuxt/app'

export function useApiFetch(request: string | (() => string), opts?: UseFetchOptions) {
  const config = useRuntimeConfig()
  const token = useCookie('auth_token')

  return useFetch(request, {
    // Automatically prefix all requests with your Laravel API URL
    baseURL: config.public.apiBaseUrl as string,
    
    ...opts,
    
    headers: {
      // Tell Laravel we want JSON back
      'Accept': 'application/json',
      // If the user has a Sanctum token, attach it to the Authorization header
      ...(token.value ? { Authorization: `Bearer ${token.value}` } : {}),
      ...opts?.headers,
    },
    
    // Optional: Globally handle 401 Unauthorized errors by logging the user out
    onResponseError({ response }) {
      if (response.status === 401) {
        token.value = null
        navigateTo('/login')
      }
    }
  })
}