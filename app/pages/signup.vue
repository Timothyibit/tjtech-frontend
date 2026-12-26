<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import { useRouter } from 'vue-router'
import { ref, onMounted, onUnmounted } from 'vue'

definePageMeta({
  layout: 'auth'
})

useSeoMeta({
  title: 'Sign up',
  description: 'Create an account to get started'
})

const toast = useToast()
const router = useRouter()
const { register, setUser, setAuthToken, isAdmin, loggedIn, fetchUser, getStoredToken } = useUserSession()
const isLoading = ref(false)

const fields = [{
  name: 'name',
  type: 'text' as const,
  label: 'Name',
  placeholder: 'Enter your name'
}, {
  name: 'email',
  type: 'email' as const,
  label: 'Email',
  placeholder: 'Enter your email'
}, {
  name: 'password',
  label: 'Password',
  type: 'password' as const,
  placeholder: 'Enter your password'
}, {
  name: 'password_confirmation',
  label: 'Confirm Password',
  type: 'password' as const,
  placeholder: 'Confirm your password'
}]

const config = useRuntimeConfig()

const openOAuthPopup = (provider: 'google' | 'github') => {
  const url = `${config.public.apiBaseUrl}/auth/${provider}`
  const width = 600
  const height = 700
  const left = window.screenX + (window.outerWidth - width) / 2
  const top = window.screenY + (window.outerHeight - height) / 2

  const popup = window.open(
    url,
    `${provider}_oauth_popup`,
    `width=${width},height=${height},left=${left},top=${top},toolbar=0,scrollbars=1,status=1,resizable=1`
  )

  if (!popup) {
    const newTab = window.open(url, '_blank')
    if (!newTab) {
      toast.add({
        title: 'Popup Blocked',
        description: 'Please allow popups or open the sign-up window directly.',
        color: 'warning',
        actions: [{
          label: `Continue with ${provider === 'google' ? 'Google' : 'GitHub'}`,
          to: url,
          target: '_blank'
        }]
      })
    }
  }
}

const handleOAuthMessage = async (event: MessageEvent) => {
  const expectedApiOrigin = (() => {
    try {
      return new URL(String(config.public.apiBaseUrl)).origin
    } catch {
      return ''
    }
  })()
  if (expectedApiOrigin && event.origin !== expectedApiOrigin) return

  if (event.data?.type === 'OAUTH_AUTH_CODE' && event.data?.code) {
    try {
      const exchanged = await $fetch<{ token: string, user: any, two_factor_required?: boolean }>(`${config.public.apiBaseUrl}/auth/oauth/exchange`, {
        method: 'POST',
        body: { code: event.data.code }
      })
      setAuthToken(exchanged.token)
      if (!exchanged.two_factor_required) {
        await navigateTo('/dashboard')
      }
    } catch {
      toast.add({ title: 'Sign-in failed', description: 'Could not verify authorization code.', color: 'error' })
    }
    return
  }

  if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
    const { token, user } = event.data
    if (!token || !user) {
      toast.add({
        title: 'Authentication Failed',
        description: 'Incomplete authentication payload received from server.',
        color: 'error'
      })
      return
    }

    setAuthToken(token)
    setUser(user)

    toast.add({
      title: 'Welcome aboard!',
      description: `Account ready for ${user.name || 'User'}`,
      color: 'success'
    })

    router.push(isAdmin.value ? '/admin' : '/dashboard')
  } else if (event.data?.type === 'OAUTH_AUTH_ERROR') {
    toast.add({
      title: 'Authentication Failed',
      description: event.data.error || 'Could not authenticate with provider.',
      color: 'error'
    })
  }
}

onMounted(async () => {
  window.addEventListener('message', handleOAuthMessage)
  if (getStoredToken()) {
    await fetchUser()
    if (loggedIn.value) {
      router.push(isAdmin.value ? '/admin' : '/dashboard')
    }
  }
})

onUnmounted(() => {
  window.removeEventListener('message', handleOAuthMessage)
})

const providers = [{
  label: 'Google',
  icon: 'i-simple-icons-google',
  type: 'button' as const,
  onClick: () => openOAuthPopup('google')
}, {
  label: 'GitHub',
  icon: 'i-simple-icons-github',
  type: 'button' as const,
  onClick: () => openOAuthPopup('github')
}]

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().trim().min(1, 'Email is required').email('Invalid email'),
  password: z.string().min(8, 'Must be at least 8 characters'),
  password_confirmation: z.string()
}).refine(data => data.password === data.password_confirmation, {
  message: "Passwords do not match",
  path: ["password_confirmation"]
})

type Schema = z.output<typeof schema>

async function onSubmit(payload: FormSubmitEvent<Schema>) {
  isLoading.value = true

  try {
    await register({
      name: payload.data.name,
      email: payload.data.email,
      password: payload.data.password,
      password_confirmation: payload.data.password_confirmation
    })

    toast.add({ title: 'Welcome aboard!', description: 'Your account has been created.', color: 'success' })
    router.push(isAdmin.value ? '/admin' : '/dashboard')
  } catch (error: any) {
    const errorMsg = error.data?.message || (error.data?.errors ? Object.values(error.data.errors).flat().join(' ') : null) || error.message || 'Unable to complete sign up right now. Please check your connection and try again.'
    toast.add({
      title: 'Registration Failed',
      description: errorMsg,
      color: 'error'
    })
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="flex flex-col items-center justify-center gap-4 p-4 min-h-[calc(100vh-4rem)]">
    <UAuthForm
      :fields="fields"
      :schema="schema"
      :providers="providers"
      title="Create an account"
      :submit="{ label: 'Create account' }"
      :loading="isLoading"
      @submit="onSubmit"
    >
      <template #description>
        Already have an account? <NuxtLink to="/login" class="text-primary font-medium hover:underline">Log in</NuxtLink>.
      </template>

      <template #separator>
        <div class="relative flex items-center justify-center my-4">
          <div class="absolute inset-0 flex items-center">
            <span class="w-full border-t border-default" />
          </div>
          <span class="relative bg-white dark:bg-gray-900 px-3 text-xs uppercase text-muted font-medium">or</span>
        </div>
      </template>

      <template #footer>
        <p class="text-xs text-center text-gray-500 dark:text-gray-400">
          By signing up, you agree to our <NuxtLink to="/terms" class="underline hover:text-gray-700">Terms of Service</NuxtLink> and <NuxtLink to="/privacy" class="underline hover:text-gray-700">Privacy Policy</NuxtLink>.
        </p>
      </template>
    </UAuthForm>
  </div>
</template>
