import { defineNuxtRouteMiddleware, navigateTo } from '#imports'
import { useUserSession } from '../composables/useUserSession'

export default defineNuxtRouteMiddleware(async (to, from) => {
  const { loggedIn, isAdmin, user, fetchUser } = useUserSession()

  // 1. HARD-REFRESH SAFEGUARD
  if (!loggedIn.value) {
    await fetchUser()
  }

  // 2. TIER 1 SECURITY: Base Authentication
  if (!loggedIn.value) {
    return navigateTo('/login')
  }

  // 3. TIER 2 SECURITY: Email Verification Check
  // Assuming Laravel returns 'email_verified_at' in the user profile
  if (loggedIn.value && user.value && !user.value.email_verified_at) {
    // Exclude the verify-email page itself to prevent infinite redirect loops
    if (to.path !== '/verify-email') {
      return navigateTo('/verify-email')
    }
  }

  // 4. TIER 3 SECURITY: Admin Authorization
  if (to.path.startsWith('/admin') && !isAdmin.value) {
    return navigateTo('/dashboard')
  }
})