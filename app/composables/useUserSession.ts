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

  // Standardized admin role check
  const isAdmin = computed(() => {
    if (!user.value) return false
    if (user.value.role === 'admin') return true
    if (Array.isArray(user.value.roles)) {
      return user.value.roles.some((r: any) => 
        r === 'admin' || r?.name === 'admin'
      )
    }
    return false
  })

  // Permission check
  const can = (permissionName: string): boolean => {
    if (!user.value || !Array.isArray(user.value.permission_list)) {
      return false
    }
    return user.value.permission_list.includes(permissionName)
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

  // Fetch user profile from backend (without auto-logging out on network hiccups)
  async function fetchUser() {
    const activeToken = getStoredToken()
    if (!activeToken) {
      return user.value
    }

    try {
      const data: any = await $fetch(`${config.public.apiBaseUrl}/user`, {
        headers: { 
          Accept: 'application/json',
          Authorization: `Bearer ${activeToken}`
        },
        credentials: 'include' 
      })

      if (data && (data.id || data.email)) {
        setUser(data)
        return data
      }
      return user.value
    } catch (error: any) {
      // Do not clear user or token on transient errors
      return user.value
    }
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