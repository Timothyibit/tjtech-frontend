<script setup lang="ts">
import { onMounted } from 'vue'

const route = useRoute()
const { fetchUser, setAuthToken, clearSession, isAdmin, hasPendingTwoFactor } = useUserSession()

onMounted(async () => {
  try {
    if (route.query.error) {
      await navigateTo(`/login?error=${encodeURIComponent(String(route.query.error))}`)
      return
    }

    const queryToken = route.query.token as string | undefined
    if (queryToken) {
      setAuthToken(queryToken)
    }

    const profile = await fetchUser(true)
    if (!profile) throw new Error('No profile returned')

    if (profile.status === 'suspended' || profile.status === 'banned' || profile.is_active === false || profile.is_active === 0) {
      await clearSession('/login?error=account_suspended')
      return
    }

    if (hasPendingTwoFactor.value) {
      await navigateTo('/login')
      return
    }

    await navigateTo(isAdmin.value ? '/admin' : '/dashboard')
  } catch (error) {
    console.error('Failed to hydrate session:', error)
    setAuthToken(null)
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
