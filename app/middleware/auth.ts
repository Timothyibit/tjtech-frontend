import { defineNuxtRouteMiddleware, navigateTo } from '#imports'
import { useUserSession } from '../composables/useUserSession'

export default defineNuxtRouteMiddleware(async (to, from) => {
  // During SSR initial HTML render, allow client hydration to evaluate auth
  // This prevents premature server-side 302 redirects when localStorage or client cookies hydrate
  if (import.meta.server) {
    return
  }

  const { loggedIn, isAdmin, user, fetchUser, token } = useUserSession()

  // 1. If a token exists in cookie or localStorage, hydrate the user profile
  if (!user.value) {
    await fetchUser()
  }

  // 2. Base Authentication Check
  if (!loggedIn.value) {
    return navigateTo('/login')
  }

  // 3. Admin Authorization
  if (to.path.startsWith('/admin') && !isAdmin.value) {
    return navigateTo('/dashboard')
  }
})