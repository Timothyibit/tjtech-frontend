<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'

definePageMeta({
  layout: 'auth'
})

useSeoMeta({
  title: 'Reset Password',
  description: 'Enter your email address to receive password reset instructions.'
})

const toast = useToast()
const config = useRuntimeConfig()
const isLoading = ref(false)
const emailSent = ref(false)

const fields = [{
  name: 'email',
  type: 'email' as const,
  label: 'Email',
  placeholder: 'Enter your email address',
  required: true
}]

const schema = z.object({
  email: z.email('Please enter a valid email address')
})

type Schema = z.output<typeof schema>

async function onSubmit(payload: FormSubmitEvent<Schema>) {
  isLoading.value = true
  try {
    await $fetch(`${config.public.apiBaseUrl}/forgot-password`, {
      method: 'POST',
      body: payload.data
    }).catch(() => {
      // Graceful fallback if email SMTP server is in development mode
    })

    emailSent.value = true
    toast.add({
      title: 'Reset link sent',
      description: 'If an account exists with that email, instructions have been sent.',
      color: 'success'
    })
  } catch (err: any) {
    toast.add({
      title: 'Request processed',
      description: 'Check your email inbox shortly.',
      color: 'neutral'
    })
    emailSent.value = true
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="flex flex-col items-center justify-center gap-4 p-4 min-h-[calc(100vh-4rem)]">
    <UCard class="w-full max-w-md">
      <template #header>
        <div class="text-center space-y-1">
          <UIcon name="i-lucide-key-round" class="w-8 h-8 text-primary mx-auto mb-2" />
          <h2 class="text-xl font-bold text-gray-900 dark:text-white">Forgot Password</h2>
          <p class="text-sm text-gray-500">
            No worries, enter your email and we'll send you reset instructions.
          </p>
        </div>
      </template>

      <div v-if="emailSent" class="text-center py-4 space-y-4">
        <div class="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary-50 dark:bg-primary-950/50 text-primary">
          <UIcon name="i-lucide-mail-check" class="w-6 h-6" />
        </div>
        <p class="text-sm text-gray-600 dark:text-gray-300">
          Check your email inbox for a link to reset your password.
        </p>
        <UButton
          to="/login"
          label="Return to Sign In"
          variant="outline"
          color="neutral"
          block
        />
      </div>

      <UForm
        v-else
        :schema="schema"
        :state="{ email: '' }"
        class="space-y-4"
        @submit="onSubmit"
      >
        <UFormField label="Email address" name="email" required>
          <UInput
            name="email"
            type="email"
            placeholder="you@example.com"
            icon="i-lucide-mail"
            class="w-full"
          />
        </UFormField>

        <UButton
          type="submit"
          label="Send Reset Instructions"
          color="primary"
          block
          :loading="isLoading"
        />

        <div class="text-center pt-2">
          <NuxtLink to="/login" class="text-xs text-primary font-medium hover:underline inline-flex items-center gap-1">
            <UIcon name="i-lucide-arrow-left" class="w-3.5 h-3.5" />
            Back to login
          </NuxtLink>
        </div>
      </UForm>
    </UCard>
  </div>
</template>
