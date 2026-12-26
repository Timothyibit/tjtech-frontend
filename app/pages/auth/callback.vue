<script setup lang="ts">
const route = useRoute()
const config = useRuntimeConfig()
const { setAuthToken } = useUserSession()
const statusText = ref('Completing sign-in...')

onMounted(async () => {
  const code = route.query.code as string | undefined
  if (!code) {
    statusText.value = 'Invalid authentication callback.'
    await navigateTo('/login?error=auth_failed')
    return
  }

  try {
    const res = await $fetch<{ token: string, two_factor_required?: boolean }>(`${config.public.apiBaseUrl}/auth/oauth/exchange`, {
      method: 'POST',
      body: { code }
    })
    setAuthToken(res.token)
    await navigateTo(res.two_factor_required ? '/login?two_factor=1' : '/dashboard')
  } catch {
    await navigateTo('/login?error=auth_failed')
  }
})
</script>

<template>
  <div class="min-h-screen flex items-center justify-center p-6 text-center">
    <div class="space-y-3">
      <UIcon name="i-lucide-loader-circle" class="w-8 h-8 animate-spin mx-auto text-primary" />
      <p class="text-sm text-muted">
        {{ statusText }}
      </p>
    </div>
  </div>
</template>
