import { computed } from 'vue'
import { useRuntimeConfig, navigateTo, useState, useCookie } from '#imports'

export function useUserSession() {
  const config = useRuntimeConfig()
  
  // Single standard persistent cookie for the bearer token
  // Use path: '/' so the cookie is visible across all routes and subdomains
  const token = useCookie<string | null>('auth_token', { 
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
    sameSite: 'lax',
    secure: true
  })
  
  // Single shared reactive user state across the entire Nuxt tree
  const user = useState<Record<string, any> | null>('auth_user', () => null)
  
  // Reliable authentication state: logged in if user exists OR token is present
  const loggedIn = computed(() => !!user.value || !!token.value)
  
  // Standardized admin role check
  const isAdmin = computed(() => {
    if (!user.value) return false
    
    // Check direct role property
    if (user.value.role === 'admin') return true
    
    // Check Spatie roles array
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

  // Helper to read current token from either cookie or localStorage fallback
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

  // Fetch the full user profile from the backend
  async function fetchUser() {
    if (user.value) {
      return user.value
    }

    const activeToken = getStoredToken()
    if (!activeToken) {
      return null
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
        user.value = data
        return data
      }
      return null
    } catch (error: any) {
      const status = error.response?.status || error.statusCode
      if (status === 401) {
        token.value = null
        if (import.meta.client) {
          try { localStorage.removeItem('tjtech_auth_token') } catch (e) {}
        }
        user.value = null
      }
      return null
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
    token.value = authToken
    if (import.meta.client && authToken) {
      try { localStorage.setItem('tjtech_auth_token', authToken) } catch (e) {}
    }
    user.value = response.user
    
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
    token.value = authToken
    if (import.meta.client && authToken) {
      try { localStorage.setItem('tjtech_auth_token', authToken) } catch (e) {}
    }
    user.value = response.user
    
    return response.user
  }

  // Unified logout action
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
      token.value = null
      if (import.meta.client) {
        try { localStorage.removeItem('tjtech_auth_token') } catch (e) {}
      }
      user.value = null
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
    login,
    register,
    clearSession 
  }
}