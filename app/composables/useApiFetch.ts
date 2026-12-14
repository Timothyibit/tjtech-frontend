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
      Accept: 'application/json',
      ...(tokenValue ? { Authorization: `Bearer ${tokenValue}` } : {})
    },
    onRequest({ options }) {
      const latestToken = getStoredToken()
      if (latestToken) {
        const existing = options.headers instanceof Headers
          ? Object.fromEntries(options.headers.entries())
          : { ...(options.headers as Record<string, string> | undefined) }
        options.headers = {
          Accept: 'application/json',
          ...existing,
          Authorization: existing.Authorization || `Bearer ${latestToken}`
        }
      }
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
