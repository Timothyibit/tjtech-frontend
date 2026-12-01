import { computed } from 'vue'
import { useRuntimeConfig, navigateTo, useState, useCookie } from '#imports'

export type AuthStatus =
  | 'idle'
  | 'verifying'
  | 'authenticated'
  | 'unauthenticated'
  | 'backend_unavailable'

const VERIFICATION_TTL_MS = 60_000
const REQUEST_TIMEOUT_MS = 5000

let pendingFetchPromise: Promise<Record<string, any> | null> | null = null

export function useUserSession() {
  const config = useRuntimeConfig()

  // Single source of token persistence: auth_token cookie + client localStorage fallback (for iframe contexts)
  const token = useCookie<string | null>('auth_token', {
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
    sameSite: 'lax',
    secure: true
  })

  // Clean up any legacy user profile caches from previous versions
  if (import.meta.client) {
    try {
      localStorage.removeItem('tjtech_auth_user')
    } catch {}
    const legacyProfileCookie = useCookie('auth_user_profile', { path: '/' })
    if (legacyProfileCookie.value) {
      legacyProfileCookie.value = null
    }
  }

  // Strictly in-memory user state verified by the backend (/api/user or /login or /register)
  const user = useState<Record<string, any> | null>('auth_user', () => null)
  const authStatus = useState<AuthStatus>('auth_status', () => 'idle')
  const verifiedAt = useState<number>('auth_verified_at', () => 0)

  const setUser = (userData: Record<string, any> | null) => {
    user.value = userData
    if (userData && (userData.id || userData.email)) {
      authStatus.value = 'authenticated'
      verifiedAt.value = Date.now()
    } else {
      verifiedAt.value = 0
      if (authStatus.value === 'authenticated') {
        authStatus.value = 'unauthenticated'
      }
    }
  }

  const setAuthToken = (tokenValue: string | null) => {
    token.value = tokenValue
    if (import.meta.client) {
      try {
        if (tokenValue) {
          localStorage.setItem('tjtech_auth_token', tokenValue)
        } else {
          localStorage.removeItem('tjtech_auth_token')
        }
      } catch {}
    }
    if (!tokenValue) {
      user.value = null
      verifiedAt.value = 0
      authStatus.value = 'unauthenticated'
    }
  }

  const getStoredToken = (): string | null => {
    if (token.value) return token.value
    if (import.meta.client) {
      try {
        const local = localStorage.getItem('tjtech_auth_token')
        if (local) {
          token.value = local
          return local
        }
      } catch {}
    }
    return null
  }

  // Logged in ONLY when a verified backend user object is present in memory
  const loggedIn = computed(() => Boolean(user.value && (user.value.id || user.value.email)))

  // Strict role/permission check derived exclusively from verified backend user payload
  const isAdmin = computed(() => {
    const currentUser = user.value
    if (!currentUser) return false

    if (currentUser.is_admin === true || currentUser.is_admin === 1 || currentUser.is_admin === '1') {
      return true
    }

    const roleStr = typeof currentUser.role === 'string' ? currentUser.role.toLowerCase() : ''
    if (['admin', 'superadmin', 'super-admin', 'administrator'].includes(roleStr)) {
      return true
    }

    if (Array.isArray(currentUser.roles)) {
      const match = currentUser.roles.some((r: any) => {
        const name = typeof r === 'string' ? r : r?.name
        return typeof name === 'string' && ['admin', 'superadmin', 'super-admin', 'administrator'].includes(name.toLowerCase())
      })
      if (match) return true
    }

    const checkPerms = (perms: any) =>
      Array.isArray(perms) &&
      perms.some((p: any) => {
        const name = typeof p === 'string' ? p : p?.name
        return typeof name === 'string' && (name.includes('admin') || name.includes('manage_users') || name.includes('access_admin'))
      })

    if (checkPerms(currentUser.permissions) || checkPerms(currentUser.permission_list)) {
      return true
    }

    return false
  })

  const can = (permissionName: string): boolean => {
    if (!user.value) return false
    if (isAdmin.value) return true
    if (Array.isArray(user.value.permission_list)) {
      return user.value.permission_list.includes(permissionName)
    }
    if (Array.isArray(user.value.permissions)) {
      return user.value.permissions.some((p: any) => (typeof p === 'string' ? p : p?.name) === permissionName)
    }
    return false
  }

  const isAccountSuspended = (u: Record<string, any> | null): boolean => {
    if (!u) return false
    return u.status === 'suspended' || u.status === 'banned' || u.is_active === false || u.is_active === 0
  }

  // Single-flight, TTL-cached backend verification against ${apiBaseUrl}/user
  async function fetchUser(force = false): Promise<Record<string, any> | null> {
    if (import.meta.server) {
      return user.value
    }

    const activeToken = getStoredToken()
    if (!activeToken) {
      user.value = null
      verifiedAt.value = 0
      authStatus.value = 'unauthenticated'
      return null
    }

    const isFresh = verifiedAt.value > 0 && (Date.now() - verifiedAt.value < VERIFICATION_TTL_MS)
    if (!force && user.value && isFresh) {
      authStatus.value = 'authenticated'
      return user.value
    }

    if (pendingFetchPromise) {
      return pendingFetchPromise
    }

    authStatus.value = 'verifying'

    pendingFetchPromise = (async () => {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null
      const timeoutId = controller ? setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS) : null

      try {
        const data: any = await $fetch(`${config.public.apiBaseUrl}/user`, {
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${activeToken}`
          },
          credentials: 'include',
          signal: controller?.signal
        })

        if (data && (data.id || data.email)) {
          if (isAccountSuspended(data)) {
            setAuthToken(null)
            user.value = null
            verifiedAt.value = 0
            authStatus.value = 'unauthenticated'
            return null
          }
          setUser(data)
          return data
        }

        // Unexpected empty/invalid payload -> fail closed
        setAuthToken(null)
        user.value = null
        verifiedAt.value = 0
        authStatus.value = 'unauthenticated'
        return null
      } catch (error: any) {
        const status = error?.statusCode ?? error?.response?.status
        if (status === 401 || status === 403) {
          // Token is invalid/expired -> clear token & fail closed
          setAuthToken(null)
          user.value = null
          verifiedAt.value = 0
          authStatus.value = 'unauthenticated'
        } else {
          // Backend unreachable / 5xx / timeout -> FAIL CLOSED (no dummy/cached user)
          user.value = null
          verifiedAt.value = 0
          authStatus.value = 'backend_unavailable'
        }
        return null
      } finally {
        if (timeoutId) clearTimeout(timeoutId)
        pendingFetchPromise = null
      }
    })()

    return pendingFetchPromise
  }

  async function login(credentials: object) {
    const response: any = await $fetch(`${config.public.apiBaseUrl}/login`, {
      method: 'POST',
      body: credentials,
      headers: { Accept: 'application/json' }
    })

    const authToken = response.token || response.access_token
    if (!authToken || !response.user) {
      throw new Error('Invalid authentication response from server.')
    }

    setAuthToken(authToken)
    setUser(response.user)
    return response.user
  }

  async function register(credentials: object) {
    const response: any = await $fetch(`${config.public.apiBaseUrl}/register`, {
      method: 'POST',
      body: credentials,
      headers: { Accept: 'application/json' }
    })

    const authToken = response.token || response.access_token
    if (!authToken || !response.user) {
      throw new Error('Invalid registration response from server.')
    }

    setAuthToken(authToken)
    setUser(response.user)
    return response.user
  }

  async function clearSession(redirectTo: string | false = '/login') {
    const activeToken = getStoredToken()
    try {
      if (activeToken) {
        await $fetch(`${config.public.apiBaseUrl}/logout`, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${activeToken}`
          },
          credentials: 'include'
        }).catch(() => {})
      }
    } finally {
      setAuthToken(null)
      user.value = null
      verifiedAt.value = 0
      authStatus.value = 'unauthenticated'
      if (redirectTo) {
        await navigateTo(redirectTo)
      }
    }
  }

  return {
    user,
    token,
    authStatus,
    loggedIn,
    isAdmin,
    can,
    fetchUser,
    setUser,
    setAuthToken,
    getStoredToken,
    login,
    register,
    clearSession
  }
}
