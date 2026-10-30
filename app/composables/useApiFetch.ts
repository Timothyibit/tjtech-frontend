import type { UseFetchOptions } from 'nuxt/app'
import { useRuntimeConfig, useCookie, useFetch, navigateTo } from '#imports'
import { defu } from 'defu'

export function useApiFetch<T>(request: string | (() => string), opts: UseFetchOptions<T> = {}) {
  const config = useRuntimeConfig()
  const token = useCookie<string | null>('auth_token', { path: '/' })

  let tokenValue = token.value
  if (!tokenValue && import.meta.client) {
    try { tokenValue = localStorage.getItem('tjtech_auth_token') } catch (e) {}
  }

  const defaults: UseFetchOptions<T> = {
    baseURL: config.public.apiBaseUrl as string,
    credentials: 'include',
    headers: {
      'Accept': 'application/json',
      ...(tokenValue ? { Authorization: `Bearer ${tokenValue}` } : {})
    },
    onResponseError({ response }) {
      if (response.status === 401) {
        token.value = null
        if (import.meta.client) {
          try { localStorage.removeItem('tjtech_auth_token') } catch (e) {}
          const userState = useState('auth_user')
          userState.value = null
          navigateTo('/login')
        }
      }
    }
  }

  const params = defu(opts, defaults)

  return useFetch(request, params)
}