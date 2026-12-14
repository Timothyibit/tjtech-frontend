import { useUserSession, useRuntimeConfig } from '#imports'

function getXsrfCookie(): string | null {
  if (typeof document === 'undefined') return null
  const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]*)/)
  return match ? decodeURIComponent(match[1] || '') : null
}

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const { getStoredToken, fetchUser } = useUserSession()
  const apiBaseUrl = (config.public.apiBaseUrl as string) || ''

  const normalizeHeaders = (input?: HeadersInit): Record<string, string> => {
    const out: Record<string, string> = {}
    if (!input) return out
    if (typeof Headers !== 'undefined' && input instanceof Headers) {
      input.forEach((value, key) => {
        out[key] = value
      })
    } else if (Array.isArray(input)) {
      for (const [key, value] of input) {
        if (key) out[key] = String(value)
      }
    } else if (typeof input === 'object') {
      for (const [key, value] of Object.entries(input)) {
        if (value !== undefined) out[key] = String(value)
      }
    }
    return out
  }

  const hasHeader = (headers: Record<string, string>, name: string) => {
    const lower = name.toLowerCase()
    return Object.keys(headers).some(k => k.toLowerCase() === lower)
  }

  const enrichBackendOptions = (request: RequestInfo, options: Record<string, unknown> = {}) => {
    const reqUrl = typeof request === 'string'
      ? request
      : (typeof Request !== 'undefined' && request instanceof Request ? request.url : '')
    const base = typeof options.baseURL === 'string' ? options.baseURL.replace(/\/$/, '') : ''
    const resolvedUrl = reqUrl.startsWith('/') && base ? `${base}${reqUrl}` : reqUrl

    if (!apiBaseUrl || (!reqUrl.startsWith(apiBaseUrl) && !resolvedUrl.startsWith(apiBaseUrl))) {
      return options
    }

    const headers = normalizeHeaders(options.headers as HeadersInit | undefined)

    if (!hasHeader(headers, 'Accept')) {
      headers['Accept'] = 'application/json'
    }

    const tokenValue = getStoredToken()
    if (tokenValue && !hasHeader(headers, 'Authorization')) {
      headers['Authorization'] = `Bearer ${tokenValue}`
    }

    const xsrfToken = getXsrfCookie()
    if (xsrfToken && !hasHeader(headers, 'X-XSRF-TOKEN')) {
      headers['X-XSRF-TOKEN'] = xsrfToken
    }

    return {
      ...options,
      credentials: (options.credentials as RequestCredentials | undefined) || 'include',
      headers
    }
  }

  const wrapFetchInstance = (instance: typeof globalThis.$fetch): typeof globalThis.$fetch => {
    const wrapped = ((request: RequestInfo, options?: Record<string, unknown>) => {
      return instance(request, enrichBackendOptions(request, options))
    }) as typeof globalThis.$fetch

    wrapped.raw = ((request: RequestInfo, options?: Record<string, unknown>) => {
      return instance.raw(request, enrichBackendOptions(request, options))
    }) as typeof instance.raw
    wrapped.native = instance.native
    wrapped.create = ((defaults?: Record<string, unknown>, ...args: unknown[]) => {
      const created = (instance.create as (...a: unknown[]) => typeof globalThis.$fetch)(defaults, ...args)
      return wrapFetchInstance(created)
    }) as typeof instance.create

    return wrapped
  }

  // Global API Interceptor: preserves $fetch.raw, $fetch.native, and $fetch.create
  globalThis.$fetch = wrapFetchInstance(globalThis.$fetch)

  // Perform a single non-blocking verification on app boot if a token is stored
  if (import.meta.client && getStoredToken()) {
    void fetchUser()
  }
})
