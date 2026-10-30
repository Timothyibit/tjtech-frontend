import { defineNuxtRouteMiddleware, navigateTo } from '#imports'
import { useUserSession } from '../composables/useUserSession'

export default defineNuxtRouteMiddleware(async (to, from) => {
  const { loggedIn, isAdmin, user, fetchUser } = useUserSession()

  // 1. HARD-REFRESH SAFEGUARD
  if (!loggedIn.value) {
    await fetchUser()
  }

  // 2. Base Authentication Check
  if (!loggedIn.value) {
    return navigateTo('/login')
  }

  // 4. TIER 3 SECURITY: Admin Authorization
  if (to.path.startsWith('/admin') && !isAdmin.value) {
    return navigateTo('/dashboard')
  }
})