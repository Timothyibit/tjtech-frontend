import { defineNuxtRouteMiddleware, navigateTo } from '#imports'
import { useUserSession } from '../composables/useUserSession'

export default defineNuxtRouteMiddleware(async (to, from) => {
  const { loggedIn, isAdmin, user, fetchUser, token } = useUserSession()

  // 1. If we have a token but no user profile yet, hydrate the user profile
  if (token.value && !user.value) {
    await fetchUser()
  }

  // 2. Base Authentication Check
  if (!loggedIn.value) {
    return navigateTo('/login')
  }

  // 3. Admin Authorization
  if (to.path.startsWith('/admin')) {
    // If user profile is not loaded yet, fetch it to check admin role
    if (!user.value) {
      await fetchUser()
    }
    
    if (!isAdmin.value) {
      return navigateTo('/dashboard')
    }
  }
})