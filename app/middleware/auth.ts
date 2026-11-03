import { defineNuxtRouteMiddleware, navigateTo } from '#imports'
import { useUserSession } from '../composables/useUserSession'

export default defineNuxtRouteMiddleware(async (to, from) => {
  const isProtectedAdmin = to.path.startsWith('/admin')
  const isProtectedDashboard = to.path.startsWith('/dashboard')

  if (!isProtectedAdmin && !isProtectedDashboard) {
    return
  }

  const { loggedIn, isAdmin, user, fetchUser, token, getStoredToken } = useUserSession()

  // 1. Ensure token is read from cookies or localStorage
  const activeToken = getStoredToken()

  // If no token exists at all and no user in state, redirect to login
  if (!activeToken && !user.value) {
    return navigateTo('/login')
  }

  // 2. Hydrate user profile if not yet in state
  if (!user.value && activeToken) {
    await fetchUser()
  }

  // If session is definitively invalid, redirect to login
  if (!loggedIn.value) {
    return navigateTo('/login')
  }

  // 3. Admin authorization check:
  // If attempting to access /admin, verify if user has admin privileges.
  // If profile is loaded and is not admin, redirect to customer dashboard.
  if (isProtectedAdmin && user.value && !isAdmin.value) {
    return navigateTo('/dashboard')
  }
})
