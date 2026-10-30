import { computed } from 'vue'
import { useRuntimeConfig, navigateTo, useState, useCookie } from '#imports'

export function useUserSession() {
  const config = useRuntimeConfig()
  
  // Token is used primarily for standard email/pass login
  const token = useCookie('auth_token', { 
    maxAge: 60 * 60 * 24 * 7,
    sameSite: 'lax',
    secure: true
  })
  
  // Single shared reactive state key across the entire application
  const user = useState<Record<string, any> | null>('auth_user', () => null)
  
  // If user state is set OR token cookie is present, consider logged in
  const loggedIn = computed(() => !!user.value || !!token.value)
  
  // Dynamically checks the Spatie roles array instead of a hardcoded string
  const isAdmin = computed(() => {
    if (!user.value) return false
    
    if (Array.isArray(user.value.roles)) {
      return user.value.roles.some((r: any) => r.name === 'admin' || (typeof r === 'string' && r === 'admin'))
    }
    
    // Fallback for standard login if Spatie array isn't loaded
    return user.value.role === 'admin'
  })

  /**
   * Evaluates if the authenticated user holds a specific permission string via Spatie.
   */
  const can = (permissionName: string): boolean => {
    if (!user.value || !Array.isArray(user.value.permission_list)) {
      return false
    }
    return user.value.permission_list.includes(permissionName)
  }

  async function fetchUser() {
    // 1. THE CIRCUIT BREAKER: If we already have the user, stop here!
    if (user.value) {
      return user.value
    }

    if (!token.value) {
      return null
    }

    try {
      const options: any = {
        headers: { 
          Accept: 'application/json',
          Authorization: `Bearer ${token.value}`
        },
        credentials: 'include' 
      }

      // 2. Fetch it from Laravel and cache it
      const data: any = await $fetch(`${config.public.apiBaseUrl}/user`, options)
      user.value = data
      return data
    } catch (error: any) {
      if (error.response?.status === 401 || error.statusCode === 401) {
        token.value = null
        user.value = null
      }
      return null
    }
  }

  async function clearSession() {
    try {
      const options: any = {
        method: 'POST',
        headers: { Accept: 'application/json' },
        credentials: 'include' // Ensures OAuth sessions are destroyed on the backend
      }
      
      if (token.value) {
        options.headers.Authorization = `Bearer ${token.value}`
      }
      
      await $fetch(`${config.public.apiBaseUrl}/logout`, options).catch(() => {}) 
    } finally {
      token.value = null
      user.value = null
      navigateTo('/login')
    }
  }

  return { 
    user, 
    token,
    loggedIn, 
    isAdmin,
    can,
    fetchUser, 
    clearSession 
  }
}