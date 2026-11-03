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

  // If no token exists at all, redirect to login
  if (!activeToken && !user.value) {
    return navigateTo('/login')
  }

  // 2. If user profile is not yet in memory, fetch it now with the token
  if (!user.value && activeToken) {
    await fetchUser()
  }

  // If still not logged in after attempting fetch, redirect to login
  if (!loggedIn.value) {
    return navigateTo('/login')
  }

  // 3. Admin authorization check:
  // If a regular authenticated customer attempts to access /admin, redirect them safely to /dashboard!
  // Do NOT send them back to /login because they ARE logged in!
  if (isProtectedAdmin && !isAdmin.value) {
    return navigateTo('/dashboard')
  }
})
