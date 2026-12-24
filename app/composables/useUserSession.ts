import { computed } from 'vue'
import { useRuntimeConfig, navigateTo, useState, useCookie, clearNuxtData, refreshNuxtData } from '#imports'

export type AuthStatus
  = | 'idle'
    | 'verifying'
    | 'authenticated'
    | 'unauthenticated'
    | 'backend_unavailable'

export interface SessionUser {
  id?: number | string
  name?: string
  username?: string
  email?: string
  avatar?: string | null
  phone?: string | null
  bio?: string | null
  status?: string
  is_active?: boolean | number
  is_admin?: boolean | number | string
  role?: string
  roles?: Array<string | { name?: string }>
  permissions?: Array<string | { name?: string }>
  permission_list?: string[]
  [key: string]: unknown
}

const VERIFICATION_TTL_MS = 60_000
const REQUEST_TIMEOUT_MS = 4000

let pendingFetchPromise: Promise<SessionUser | null> | null = null
let legacyCacheCleaned = false

export function useUserSession() {
  const config = useRuntimeConfig()

  const token = useCookie<string | null>('auth_token', {
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
    sameSite: 'none',
    secure: true
  })

  if (import.meta.client && !legacyCacheCleaned) {
    legacyCacheCleaned = true
    try {
      localStorage.removeItem('tjtech_auth_user')
    } catch {
      // Ignore storage restriction
    }
    try {
      if (document.cookie.includes('auth_user_profile=')) {
        document.cookie = 'auth_user_profile=; Path=/; Max-Age=0'
      }
    } catch {
      // Ignore cookie restriction
    }
  }

  const user = useState<SessionUser | null>('auth_user', () => null)
  const authStatus = useState<AuthStatus>('auth_status', () => 'idle')
  const verifiedAt = useState<number>('auth_verified_at', () => 0)
  const twoFactorRequired = useState<boolean>('auth_2fa_required', () => false)

  const setUser = (userData: SessionUser | null) => {
    const prevId = user.value?.id ?? user.value?.email ?? null
    const nextId = userData?.id ?? userData?.email ?? null
    user.value = userData
    if (userData && (userData.id || userData.email)) {
      authStatus.value = 'authenticated'
      verifiedAt.value = Date.now()
    } else {
      verifiedAt.value = 0
      twoFactorRequired.value = false
      if (authStatus.value === 'authenticated') {
        authStatus.value = 'unauthenticated'
      }
    }
    if (import.meta.client && prevId !== nextId) {
      clearNuxtData('user-chats-sidebar')
      void refreshNuxtData('user-chats-sidebar')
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
      } catch {
        // Ignore storage errors
      }
    }
    if (!tokenValue) {
      user.value = null
      verifiedAt.value = 0
      twoFactorRequired.value = false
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
      } catch {
        // Ignore storage errors
      }
    }
    return null
  }

  const loggedIn = computed(() => Boolean(user.value && (user.value.id || user.value.email) && !twoFactorRequired.value))
  const hasPendingTwoFactor = computed(() => Boolean(user.value && (user.value.id || user.value.email) && twoFactorRequired.value))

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
      const match = currentUser.roles.some((r) => {
        const name = typeof r === 'string' ? r : r?.name
        return typeof name === 'string' && ['admin', 'superadmin', 'super-admin', 'administrator'].includes(name.toLowerCase())
      })
      if (match) return true
    }

    const checkPerms = (perms: Array<string | { name?: string }> | undefined) =>
      Array.isArray(perms)
      && perms.some((p) => {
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
      return user.value.permissions.some(p => (typeof p === 'string' ? p : p?.name) === permissionName)
    }
    return false
  }

  const isAccountSuspended = (u: SessionUser | null): boolean => {
    if (!u) return false
    return u.status === 'suspended' || u.status === 'banned' || u.is_active === false || u.is_active === 0
  }

  async function claimSupportConversations(explicitToken?: string | null): Promise<void> {
    if (import.meta.server) return
    const activeToken = explicitToken || getStoredToken()
    if (!activeToken || twoFactorRequired.value) return

    let visitorId = ''
    try {
      visitorId = localStorage.getItem('tj_support_sid') || ''
    } catch {
      visitorId = ''
    }
    if (!visitorId) return

    try {
      await $fetch(`${config.public.apiBaseUrl}/v1/support/conversations/claim`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${activeToken}`,
          'X-Support-Visitor': visitorId
        },
        credentials: 'include',
        body: { visitorId },
        retry: 0
      })
      clearNuxtData('user-chats-sidebar')
      void refreshNuxtData('user-chats-sidebar')
    } catch {
      // Non-fatal if user has no guest support conversations to claim
    }
  }

  async function checkTwoFactorSession(explicitToken?: string | null): Promise<boolean> {
    if (import.meta.server) return false

    const activeToken = explicitToken || getStoredToken()
    if (!activeToken) {
      twoFactorRequired.value = false
      return false
    }

    try {
      const res = await $fetch<{ enabled?: boolean, verifiedForSession?: boolean }>(`${config.public.apiBaseUrl}/v1/user/2fa/status`, {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${activeToken}`
        },
        credentials: 'include',
        retry: 0,
        timeout: REQUEST_TIMEOUT_MS
      })

      const required = Boolean(res?.enabled && !res?.verifiedForSession)
      twoFactorRequired.value = required
      return required
    } catch {
      twoFactorRequired.value = false
      return false
    }
  }

  async function verifyTwoFactorChallenge(code: string): Promise<{ usedRecoveryCode?: boolean, remainingRecoveryCodes?: number }> {
    const activeToken = getStoredToken()
    if (!activeToken) {
      throw new Error('Authentication session not found.')
    }

    const res = await $fetch<{ verified?: boolean, usedRecoveryCode?: boolean, remainingRecoveryCodes?: number }>(`${config.public.apiBaseUrl}/v1/user/2fa/verify`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${activeToken}`
      },
      credentials: 'include',
      body: { code }
    })

    twoFactorRequired.value = false
    verifiedAt.value = Date.now()
    authStatus.value = 'authenticated'
    void claimSupportConversations(activeToken)
    clearNuxtData('user-chats-sidebar')
    void refreshNuxtData('user-chats-sidebar')

    return {
      usedRecoveryCode: Boolean(res?.usedRecoveryCode),
      remainingRecoveryCodes: typeof res?.remainingRecoveryCodes === 'number' ? res.remainingRecoveryCodes : undefined
    }
  }

  async function fetchUser(force = false): Promise<SessionUser | null> {
    if (import.meta.server) {
      return user.value
    }

    const activeToken = getStoredToken()
    if (!activeToken) {
      user.value = null
      verifiedAt.value = 0
      twoFactorRequired.value = false
      authStatus.value = 'unauthenticated'
      return null
    }

    const isFresh = verifiedAt.value > 0 && (Date.now() - verifiedAt.value < VERIFICATION_TTL_MS)
    if (!force && user.value && isFresh && !twoFactorRequired.value) {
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
        const requestHeaders = {
          Accept: 'application/json',
          Authorization: `Bearer ${activeToken}`
        }
        const [data, twoFactorRes] = await Promise.all([
          $fetch<SessionUser>(`${config.public.apiBaseUrl}/user`, {
            headers: requestHeaders,
            credentials: 'include',
            retry: 0,
            signal: controller?.signal
          }),
          $fetch<{ enabled?: boolean, verifiedForSession?: boolean }>(`${config.public.apiBaseUrl}/v1/user/2fa/status`, {
            headers: requestHeaders,
            credentials: 'include',
            retry: 0,
            signal: controller?.signal
          }).catch(() => null)
        ])

        if (data && (data.id || data.email)) {
          if (isAccountSuspended(data)) {
            setAuthToken(null)
            user.value = null
            verifiedAt.value = 0
            twoFactorRequired.value = false
            authStatus.value = 'unauthenticated'
            return null
          }
          const pending2fa = Boolean(twoFactorRes?.enabled && !twoFactorRes?.verifiedForSession)
          twoFactorRequired.value = pending2fa
          setUser(data)
          if (!pending2fa) {
            void claimSupportConversations(activeToken)
          }
          return data
        }

        setAuthToken(null)
        user.value = null
        verifiedAt.value = 0
        twoFactorRequired.value = false
        authStatus.value = 'unauthenticated'
        return null
      } catch (error: unknown) {
        const err = error as { statusCode?: number, response?: { status?: number } }
        const status = err?.statusCode ?? err?.response?.status
        if (status === 401 || status === 403) {
          setAuthToken(null)
          user.value = null
          verifiedAt.value = 0
          twoFactorRequired.value = false
          authStatus.value = 'unauthenticated'
        } else {
          user.value = null
          verifiedAt.value = 0
          twoFactorRequired.value = false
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

  async function login(credentials: Record<string, unknown>) {
    const response = await $fetch<{ token?: string, access_token?: string, user?: SessionUser, requires_two_factor?: boolean }>(`${config.public.apiBaseUrl}/login`, {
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
    if (response.requires_two_factor) {
      twoFactorRequired.value = true
    } else {
      const pending2fa = await checkTwoFactorSession(authToken)
      if (!pending2fa) {
        void claimSupportConversations(authToken)
      }
    }
    clearNuxtData('user-chats-sidebar')
    void refreshNuxtData('user-chats-sidebar')
    return response.user
  }

  async function register(credentials: Record<string, unknown>) {
    const response = await $fetch<{ token?: string, access_token?: string, user?: SessionUser }>(`${config.public.apiBaseUrl}/register`, {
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
    twoFactorRequired.value = false
    clearNuxtData('user-chats-sidebar')
    void refreshNuxtData('user-chats-sidebar')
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
      twoFactorRequired.value = false
      authStatus.value = 'unauthenticated'
      clearNuxtData('user-chats-sidebar')
      void refreshNuxtData('user-chats-sidebar')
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
    twoFactorRequired,
    hasPendingTwoFactor,
    isAdmin,
    can,
    fetchUser,
    checkTwoFactorSession,
    verifyTwoFactorChallenge,
    setUser,
    setAuthToken,
    getStoredToken,
    login,
    register,
    clearSession
  }
}
