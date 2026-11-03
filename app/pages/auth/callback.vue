<script setup lang="ts">
import { onMounted } from 'vue'

const router = useRouter()
const route = useRoute()
const config = useRuntimeConfig()

const { fetchUser, getStoredToken, clearSession } = useUserSession()

onMounted(async () => {
  try {
    // 0. Check if backend returned an error parameter directly in OAuth callback
    if (route.query.error) {
      await navigateTo(`/login?error=${encodeURIComponent(String(route.query.error))}`)
      return
    }

    // 1. If backend passed bearer token in URL query (?token=...), persist it to cookie and localStorage
    const queryToken = route.query.token as string | undefined
    if (queryToken) {
      const cookie = useCookie('auth_token', { path: '/', maxAge: 60 * 60 * 24 * 7, secure: true, sameSite: 'lax' })
      cookie.value = queryToken
      try {
        localStorage.setItem('tjtech_auth_token', queryToken)
      } catch (e) {}
    }

    // 2. Hydrate user profile from backend
    const profile = await fetchUser(true)
    if (!profile) throw new Error('No profile returned')
    
    // Security check: verify if the authenticated account has been suspended or banned
    if (profile.status === 'suspended' || profile.status === 'banned' || profile.is_active === false || profile.is_active === 0) {
      await clearSession()
      await navigateTo('/login?error=account_suspended')
      return
    }

    // Check if admin or standard customer
    const isAdmin = profile.role === 'admin' || profile.is_admin === true || (Array.isArray(profile.roles) && profile.roles.some((r: any) => r.name === 'admin' || r === 'admin'))
    if (isAdmin) {
      await navigateTo('/admin')
    } else {
      await navigateTo('/dashboard')
    }
  } catch (error) {
    console.error('Failed to hydrate session:', error)
    await navigateTo('/login?error=auth_failed')
  }
})
</script>

<template>
  <div class="flex flex-col items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900 px-4 sm:px-6 lg:px-8">
    <div class="flex flex-col items-center max-w-md w-full space-y-4 text-center">
      <UIcon name="i-heroicons-arrow-path" class="w-12 h-12 text-primary animate-spin" />
      <h2 class="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white">
        Completing Secure Sign-in...
      </h2>
      <p class="text-sm sm:text-base text-gray-500 dark:text-gray-400">
        Setting up your secure session and preparing your dashboard.
      </p>
    </div>
  </div>
</template>