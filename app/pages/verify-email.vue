<script setup lang="ts">
import { ref } from 'vue'

definePageMeta({
  // middleware: 'auth'
})

const { user, clearSession, getStoredToken } = useUserSession()
const config = useRuntimeConfig()
const toast = useToast()
const isResending = ref(false)

async function resendVerification() {
  isResending.value = true
  try {
    const token = getStoredToken()
    await $fetch(`${config.public.apiBaseUrl}/email/verification-notification`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      },
      credentials: 'include'
    })
    toast.add({
      title: 'Verification Link Sent',
      description: 'A new verification link has been sent to your email address.',
      color: 'success'
    })
  } catch (error: any) {
    toast.add({
      title: 'Unable to Send Email',
      description: error.response?._data?.message || error?.message || 'Could not reach the server to resend the verification email.',
      color: 'error'
    })
  } finally {
    isResending.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center px-4 py-12 bg-gray-50 dark:bg-gray-900">
    <UCard class="w-full max-w-md text-center shadow-lg" :ui="{ ring: 'ring-1 ring-gray-200 dark:ring-gray-800' }">
      <div class="flex flex-col items-center py-6">
        <div class="w-16 h-16 bg-primary-100 dark:bg-primary-950/50 rounded-full flex items-center justify-center mb-5">
          <UIcon name="i-lucide-mail" class="w-8 h-8 text-primary" />
        </div>

        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Verify Your Email</h1>
        
        <p class="text-sm text-gray-600 dark:text-gray-400 mt-2 px-2 leading-relaxed">
          Thanks for signing up for TJ Tech! We sent a verification link to 
          <span class="font-semibold text-gray-900 dark:text-white">{{ user?.email || 'your email' }}</span>.
          Please click the link in that email to confirm your account.
        </p>

        <div class="mt-8 flex flex-col gap-3 w-full">
          <UButton
            block
            color="primary"
            variant="solid"
            :loading="isResending"
            @click="resendVerification"
          >
            Resend Verification Email
          </UButton>

          <UButton
            block
            color="neutral"
            variant="ghost"
            to="/dashboard"
          >
            Go to Dashboard
          </UButton>

          <UButton
            block
            color="neutral"
            variant="link"
            size="sm"
            @click="clearSession()"
          >
            Log Out
          </UButton>
        </div>
      </div>
    </UCard>
  </div>
</template>
