import { defineNuxtRouteMiddleware, navigateTo } from '#imports'
import { useUserSession } from '../composables/useUserSession'

export default defineNuxtRouteMiddleware(async (to, from) => {
  const isProtectedAdmin = to.path.startsWith('/admin')
  const isProtectedDashboard = to.path.startsWith('/dashboard')
  const isAuthPage = to.path === '/login' || to.path === '/signup'

  const { loggedIn, isAdmin, user, fetchUser, token, getStoredToken } = useUserSession()
  const activeToken = getStoredToken()

  // 1. If user is already authenticated and visits /login or /signup, redirect them to their respective destination
  if (isAuthPage && (user.value || activeToken)) {
    if (!user.value && activeToken) {
      await fetchUser().catch(() => {})
    }
    if (loggedIn.value) {
      return navigateTo(isAdmin.value ? '/admin' : '/dashboard')
    }
  }

  // Only protect /admin and /dashboard
  if (!isProtectedAdmin && !isProtectedDashboard) {
    return
  }

  // 2. If no token exists at all and no user in state, redirect to login
  if (!activeToken && !user.value) {
    return navigateTo('/login')
  }

  // 3. Hydrate user profile if not yet in state
  if (!user.value && activeToken) {
    await fetchUser().catch(() => {})
  }

  // If session is definitively invalid, redirect to login
  if (!loggedIn.value) {
    return navigateTo('/login')
  }

  // 4. Admin authorization check:
  // If attempting to access /admin, verify if user has admin privileges.
  // If profile is loaded and is not admin, redirect to customer dashboard.
  if (isProtectedAdmin && user.value && !isAdmin.value) {
    return navigateTo('/dashboard')
  }
})
