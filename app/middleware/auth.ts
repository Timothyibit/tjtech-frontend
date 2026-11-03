import { defineNuxtRouteMiddleware, navigateTo } from '#imports'
import { useUserSession } from '../composables/useUserSession'

export default defineNuxtRouteMiddleware(async (to, from) => {
  const isProtectedAdmin = to.path.startsWith('/admin')
  const isProtectedDashboard = to.path.startsWith('/dashboard')

  if (!isProtectedAdmin && !isProtectedDashboard) {
    return
  }

  const { loggedIn, isAdmin, user, fetchUser, token } = useUserSession()

  // 1. If user is not yet hydrated in state, fetch with token
  if (!user.value) {
    const fetched = await fetchUser()
  }

  // 2. Authentication check
  if (!loggedIn.value) {
    return navigateTo('/login')
  }

  // 3. Admin authorization: if attempting to access /admin but not an admin
  if (isProtectedAdmin && !isAdmin.value) {
    return navigateTo('/dashboard')
  }
})
