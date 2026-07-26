import { defineNuxtPlugin } from '#app'
import { useUserSession, useCookie } from '#imports'

export default defineNuxtPlugin(async () => {
  const { fetchUser } = useUserSession()
  const token = useCookie('auth_token')

  // Only ask Laravel for the user profile if an auth token actually exists in the browser
  if (token.value) {
    try {
      await fetchUser()
    } catch (error) {
      console.error('Failed to restore user session:', error)
      // If the token is invalid or expired, clear it silently so the user can log in again
      token.value = null
    }
  }
})