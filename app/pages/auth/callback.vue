<script setup lang="ts">
import { onMounted } from 'vue'

const router = useRouter()
const config = useRuntimeConfig()
const token = useCookie('auth_token')

onMounted(async () => {
  try {
    // 1. Force a first-party fetch to the backend to hydrate the session and lock the cookie
    await $fetch(`${config.public.apiBaseUrl}/v1/user`, {
      headers: {
        'Accept': 'application/json',
        ...(token.value ? { 'Authorization': `Bearer ${token.value}` } : {})
      },
      credentials: 'include'
    })
    
    // 2. Once the session is confirmed, route safely to the dashboard
    router.push('/dashboard')
  } catch (error) {
    console.error('Failed to hydrate session:', error)
    // If it fails, bounce them back to the login page
    router.push('/login?error=auth_failed')
  }
})
</script>

<template>
  <div class="flex flex-col items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900 px-4 sm:px-6 lg:px-8">
    <div class="flex flex-col items-center max-w-md w-full space-y-4 text-center">
      <UIcon name="i-heroicons-arrow-path" class="w-12 h-12 text-primary animate-spin" />
      <h2 class="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white">
        Authenticating with GitHub...
      </h2>
      <p class="text-sm sm:text-base text-gray-500 dark:text-gray-400">
        Please wait a moment while we securely set up your session.
      </p>
    </div>
  </div>
</template>