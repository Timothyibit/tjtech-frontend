<script setup lang="ts">
const route = useRoute()
const config = useRuntimeConfig()

const state = ref<'idle' | 'loading' | 'success' | 'error'>('idle')
const message = ref('')

useSeoMeta({
  title: 'Unsubscribe - T-J Technologies',
  description: 'Manage your email update preferences with T-J Technologies.'
})

onMounted(async () => {
  const token = String(route.query.token || '').trim()
  if (!token) {
    state.value = 'error'
    message.value = 'This unsubscribe link is missing a valid token.'
    return
  }

  state.value = 'loading'
  try {
    const res = await $fetch<{ status: string, message?: string }>(
      `${config.public.apiBaseUrl}/v1/subscribers/unsubscribe/${encodeURIComponent(token)}`,
      { method: 'POST', headers: { Accept: 'application/json' } }
    )
    state.value = 'success'
    message.value = res.message || 'You\'ve been unsubscribed.'
  } catch (err: unknown) {
    const fetchErr = err as { data?: { message?: string } }
    state.value = 'error'
    message.value = fetchErr?.data?.message || 'This unsubscribe link is invalid or expired.'
  }
})
</script>

<template>
  <UContainer class="max-w-lg py-20 text-center">
    <div class="rounded-2xl border border-default bg-default p-8 space-y-4">
      <div
        v-if="state === 'loading'"
        class="flex flex-col items-center gap-3 py-4"
      >
        <UIcon
          name="i-lucide-loader-circle"
          class="size-8 text-primary animate-spin"
        />
        <p class="text-sm text-muted">
          Updating your subscription preference...
        </p>
      </div>

      <template v-else-if="state === 'success'">
        <div class="size-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
          <UIcon
            name="i-lucide-check"
            class="size-6"
          />
        </div>
        <h1 class="text-xl font-semibold text-highlighted">
          You've been unsubscribed.
        </h1>
        <p class="text-sm text-muted">
          {{ message }}
        </p>
      </template>

      <template v-else>
        <div class="size-12 rounded-full bg-error/10 text-error flex items-center justify-center mx-auto">
          <UIcon
            name="i-lucide-alert-circle"
            class="size-6"
          />
        </div>
        <h1 class="text-xl font-semibold text-highlighted">
          Could not unsubscribe
        </h1>
        <p class="text-sm text-muted">
          {{ message }}
        </p>
      </template>

      <div class="pt-2">
        <UButton
          label="Return to Home"
          to="/"
          color="neutral"
          variant="outline"
        />
      </div>
    </div>
  </UContainer>
</template>
