import type { UseFetchOptions } from 'nuxt/app'
import { useRuntimeConfig, useFetch, navigateTo } from '#imports'
import { defu } from 'defu'
import { useUserSession } from './useUserSession'

export function useApiFetch<T>(request: string | (() => string), opts: UseFetchOptions<T> = {}) {
  const config = useRuntimeConfig()
  const { getStoredToken, setAuthToken } = useUserSession()
  const tokenValue = getStoredToken()

  const defaults: UseFetchOptions<T> = {
    baseURL: config.public.apiBaseUrl as string,
    credentials: 'include',
    headers: {
      'Accept': 'application/json',
      ...(tokenValue ? { Authorization: `Bearer ${tokenValue}` } : {})
    },
    onResponseError({ response }) {
      if (response.status === 401) {
        setAuthToken(null)
        if (import.meta.client) {
          navigateTo('/login?error=session_expired')
        }
      }
    }
  }

  const params = defu(opts, defaults)

  return useFetch(request, params)
}
