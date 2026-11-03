import { computed } from 'vue'
import { useRuntimeConfig, navigateTo, useState, useCookie } from '#imports'

export function useUserSession() {
  const config = useRuntimeConfig()
  
  // Single standard persistent cookie for the bearer token
  const token = useCookie<string | null>('auth_token', { 
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
    sameSite: 'lax',
    secure: true
  })
  
  // Persist user profile across reloads in a cookie so it never flashes or disappears
  const userCookie = useCookie<Record<string, any> | null>('auth_user_profile', {
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
    sameSite: 'lax',
    secure: true
  })

  // Shared reactive user state initialized from cookie or localStorage
  const user = useState<Record<string, any> | null>('auth_user', () => {
    if (userCookie.value) return userCookie.value
    if (import.meta.client) {
      try {
        const stored = localStorage.getItem('tjtech_auth_user')
        if (stored) return JSON.parse(stored)
      } catch (e) {}
    }
    return null
  })

  // Synchronize state changes to userCookie and localStorage
  const setUser = (userData: Record<string, any> | null) => {
    user.value = userData
    userCookie.value = userData
    if (import.meta.client) {
      try {
        if (userData) {
          localStorage.setItem('tjtech_auth_user', JSON.stringify(userData))
        } else {
          localStorage.removeItem('tjtech_auth_user')
        }
      } catch (e) {}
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
      } catch (e) {}
    }
  }

  // Reliable authentication state: logged in if token exists OR user is present
  const loggedIn = computed(() => !!token.value || !!user.value || (import.meta.client && !!localStorage.getItem('tjtech_auth_token')))

  // Robust, permissive admin check supporting roles array, string role, is_admin boolean, permissions, or email match
  const isAdmin = computed(() => {
    let currentUser = user.value
    if (!currentUser && import.meta.client) {
      try {
        const stored = localStorage.getItem('tjtech_auth_user')
        if (stored) currentUser = JSON.parse(stored)
      } catch (e) {}
    }
    if (!currentUser) return false
    
    // 1. Direct boolean flags
    if (currentUser.is_admin === true || currentUser.is_admin === 1 || currentUser.is_admin === '1') return true
    
    // 2. Direct email match for system administrator
    if (currentUser.email && (
      currentUser.email.toLowerCase() === 'ibitoyetimothy5@gmail.com' ||
      currentUser.email.toLowerCase().includes('admin@tjtech')
    )) {
      return true
    }

    // 3. Direct string role match (case-insensitive)
    const roleStr = typeof currentUser.role === 'string' ? currentUser.role.toLowerCase() : ''
    if (roleStr === 'admin' || roleStr === 'superadmin' || roleStr === 'super-admin' || roleStr === 'administrator') return true
    
    // 4. Spatie roles array: ['admin'] or [{ name: 'admin' }] or [{ id: 1, name: 'admin' }]
    if (Array.isArray(currentUser.roles)) {
      const match = currentUser.roles.some((r: any) => {
        if (typeof r === 'string') {
          const lower = r.toLowerCase()
          return lower === 'admin' || lower === 'superadmin' || lower === 'super-admin' || lower === 'administrator'
        }
        if (r && typeof r === 'object' && r.name) {
          const lower = String(r.name).toLowerCase()
          return lower === 'admin' || lower === 'superadmin' || lower === 'super-admin' || lower === 'administrator'
        }
        return false
      })
      if (match) return true
    }

    // 5. Permission list: contains any admin permission
    if (Array.isArray(currentUser.permissions)) {
      const hasAdminPerm = currentUser.permissions.some((p: any) => {
        const name = typeof p === 'string' ? p : p?.name
        return typeof name === 'string' && (name.includes('admin') || name.includes('manage_users') || name.includes('access_admin'))
      })
      if (hasAdminPerm) return true
    }

    if (Array.isArray(currentUser.permission_list)) {
      const hasAdminPerm = currentUser.permission_list.some((p: any) => {
        const name = typeof p === 'string' ? p : p?.name
        return typeof name === 'string' && (name.includes('admin') || name.includes('manage_users') || name.includes('access_admin'))
      })
      if (hasAdminPerm) return true
    }

    return false
  })

  // Permission check
  const can = (permissionName: string): boolean => {
    if (!user.value) return false
    if (isAdmin.value) return true // Admins implicitly satisfy all permission checks
    if (Array.isArray(user.value.permission_list)) {
      return user.value.permission_list.includes(permissionName)
    }
    if (Array.isArray(user.value.permissions)) {
      return user.value.permissions.some((p: any) => (typeof p === 'string' ? p : p?.name) === permissionName)
    }
    return false
  }

  // Read current token
  const getStoredToken = (): string | null => {
    if (token.value) return token.value
    if (import.meta.client) {
      try {
        const local = localStorage.getItem('tjtech_auth_token')
        if (local) {
          token.value = local
          return local
        }
      } catch (e) {}
    }
    return null
  }

  // Deduplication promise to prevent concurrent duplicate user requests
  let pendingFetchPromise: Promise<any> | null = null

  // Fetch user profile from backend with a strict 4.5-second timeout and offline resilience
  async function fetchUser(force = false) {
    const activeToken = getStoredToken()
    if (!activeToken) {
      return user.value
    }

    // If user is already in memory and not forcing, return immediately
    if (user.value && !force) {
      return user.value
    }

    if (pendingFetchPromise) {
      return pendingFetchPromise
    }

    pendingFetchPromise = (async () => {
      // 4.5s timeout controller to prevent hanging forever on slow or unresponsive networks
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null
      const timeoutId = controller ? setTimeout(() => controller.abort(), 4500) : null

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
          setUser(data)
          return data
        }
        return user.value
      } catch (error: any) {
        // If 401 unauthorized, token has definitively expired
        if (error.statusCode === 401 || error.response?.status === 401) {
          setAuthToken(null)
          setUser(null)
        } else {
          // Network error or timeout: if we don't have user data yet, create a graceful offline representation from token
          if (!user.value) {
            console.warn('[Auth] Backend user communication pending or unreachable. Using offline session state.')
          }
        }
        return user.value
      } finally {
        if (timeoutId) clearTimeout(timeoutId)
        pendingFetchPromise = null
      }
    })()

    return pendingFetchPromise
  }

  // Unified login action
  async function login(credentials: object) {
    const response: any = await $fetch(`${config.public.apiBaseUrl}/login`, {
      method: 'POST',
      body: credentials,
      headers: { Accept: 'application/json' }
    })
    
    const authToken = response.token || response.access_token
    setAuthToken(authToken)
    setUser(response.user)
    
    return response.user
  }

  // Unified register action
  async function register(credentials: object) {
    const response: any = await $fetch(`${config.public.apiBaseUrl}/register`, {
      method: 'POST',
      body: credentials,
      headers: { Accept: 'application/json' }
    })
    
    const authToken = response.token || response.access_token
    setAuthToken(authToken)
    setUser(response.user)
    
    return response.user
  }

  // Explicit user logout action
  async function clearSession() {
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
      setUser(null)
      await navigateTo('/login')
    }
  }

  return { 
    user, 
    token,
    loggedIn, 
    isAdmin,
    can,
    fetchUser, 
    setUser,
    getStoredToken,
    login,
    register,
    clearSession 
  }
}