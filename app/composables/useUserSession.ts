import { computed } from 'vue'
import { useRuntimeConfig, navigateTo, useState } from '#imports'

export function useUserSession() {
  const config = useRuntimeConfig()
  
  // Hold the user state globally
  const user = useState<Record<string, any> | null>('user', () => null)
  
  // Computed property so the UI instantly updates when the user loads
  const loggedIn = computed(() => !!user.value)

  // Asks Laravel for the currently authenticated user
  async function fetchUser() {
    try {
      // Points to the default routes/api.php '/user' endpoint
      const data = await $fetch(`${config.public.apiBaseUrl}/user`, {
        headers: { Accept: 'application/json' },
        credentials: 'include' // CRITICAL: This passes the Laravel session cookie
      })
      user.value = data
    } catch (error) {
      // If it fails (401 Unauthorized), the user is not logged in
      user.value = null
    }
  }

  // Logs the user out
  async function clearSession() {
    try {
      await $fetch(`${config.public.apiBaseUrl}/logout`, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        credentials: 'include'
      })
    } catch (e) {
      console.error('Logout failed', e)
    } finally {
      user.value = null
      navigateTo('/')
    }
  }

  return { 
    user, 
    loggedIn, 
    fetchUser, 
    clearSession 
  }
}