import { defineNuxtRouteMiddleware, navigateTo } from '#imports'
import { useUserSession } from '../composables/useUserSession'

export default defineNuxtRouteMiddleware(async (to) => {
  // Token fallback can live in localStorage inside iframe contexts, so perform fail-closed gate on client
  if (import.meta.server) {
    return
  }

  const isProtectedAdmin = to.path.startsWith('/admin')
  const isProtectedDashboard = to.path.startsWith('/dashboard')
  const isProtectedCheckout = to.path.startsWith('/checkout')
  const isVerifyEmail = to.path.startsWith('/verify-email')
  const isProtected = isProtectedAdmin || isProtectedDashboard || isProtectedCheckout || isVerifyEmail
  const isAuthPage = to.path === '/login' || to.path === '/signup'

  const { loggedIn, hasPendingTwoFactor, isAdmin, authStatus, fetchUser, getStoredToken } = useUserSession()
  const activeToken = getStoredToken()

  // 1. On /login or /signup, only auto-redirect if backend verifies an active session and 2FA is satisfied
  if (isAuthPage) {
    if (loggedIn.value) {
      return navigateTo(isAdmin.value ? '/admin' : '/dashboard')
    }
    if (activeToken && !to.query.error) {
      await fetchUser()
      if (loggedIn.value) {
        return navigateTo(isAdmin.value ? '/admin' : '/dashboard')
      }
      if (hasPendingTwoFactor.value && to.path === '/signup') {
        return navigateTo('/login')
      }
    }
    return
  }

  if (!isProtected) {
    return
  }

  // 2. Fail closed immediately when no token exists
  if (!activeToken) {
    return navigateTo(`/login?redirect=${encodeURIComponent(to.fullPath)}`)
  }

  // 3. Verify token with backend (deduplicated & TTL-cached so SPA navigation does not spam /user)
  await fetchUser()

  if (authStatus.value === 'backend_unavailable') {
    return navigateTo(`/login?error=backend_unavailable&redirect=${encodeURIComponent(to.fullPath)}`)
  }

  if (hasPendingTwoFactor.value) {
    return navigateTo(`/login?redirect=${encodeURIComponent(to.fullPath)}`)
  }

  if (!loggedIn.value) {
    return navigateTo(`/login?error=session_expired&redirect=${encodeURIComponent(to.fullPath)}`)
  }

  // 4. Role gate for /admin routes
  if (isProtectedAdmin && !isAdmin.value) {
    return navigateTo('/dashboard')
  }
})
