import { computed } from 'vue'
import { useRuntimeConfig, navigateTo, useState, useCookie } from '#imports'

export function useUserSession() {
  const config = useRuntimeConfig()
  const token = useCookie('auth_token', { maxAge: 60 * 60 * 24 * 7 })
  
  // Single shared reactive state key across the entire application
  const user = useState<Record<string, any> | null>('auth_user', () => null)
  
  const loggedIn = computed(() => !!user.value && !!token.value)
  const isAdmin = computed(() => user.value?.role === 'admin')

  async function fetchUser() {
    if (!token.value) {
      user.value = null
      return null
    }

    try {
      const data: any = await $fetch(`${config.public.apiBaseUrl}/user`, {
        headers: { 
          Accept: 'application/json',
          Authorization: `Bearer ${token.value}` 
        }
      })
      user.value = data
      return data
    } catch (error) {
      // Token is invalid or expired
      token.value = null
      user.value = null
      return null
    }
  }

  async function clearSession() {
    try {
      if (token.value) {
        await $fetch(`${config.public.apiBaseUrl}/logout`, {
          method: 'POST',
          headers: { 
            Accept: 'application/json',
            Authorization: `Bearer ${token.value}`
          }
        }).catch(() => {}) // Catch silent network fails so logout always proceeds
      }
    } finally {
      // 1. Destroy browser token
      token.value = null
      // 2. Wipe Vue reactive memory
      user.value = null
      // 3. Force route back to homepage or login
      navigateTo('/login')
    }
  }

  return { 
    user, 
    token,
    loggedIn, 
    isAdmin,
    fetchUser, 
    clearSession 
  }
}