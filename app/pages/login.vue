<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import { onMounted, onUnmounted } from 'vue'

definePageMeta({
  layout: 'auth'
})

useSeoMeta({
  title: 'Sign in to your account',
  description: 'Enter your credentials to access your account.'
})

const toast = useToast()
const router = useRouter()
const { login, setUser, token: authToken } = useUserSession()
const isLoading = ref(false)

const fields = [{
  name: 'email',
  type: 'text' as const,
  label: 'Email',
  placeholder: 'Enter your email',
  required: true
}, {
  name: 'password',
  label: 'Password',
  type: 'password' as const,
  placeholder: 'Enter your password'
}, {
  name: 'remember',
  label: 'Remember me',
  type: 'checkbox' as const
}]

const config = useRuntimeConfig()

// Open clean OAuth popup flow complying with cross-origin iframe security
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
    // If popup blocker triggers, fallback to direct top-level navigation
    window.open(url, '_blank')
  }
}

// Listen for postMessage handshake from the popup window
const handleOAuthMessage = (event: MessageEvent) => {
  if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
    const { token, user } = event.data
    if (token) {
      authToken.value = token
      try {
        localStorage.setItem('tjtech_auth_token', token)
      } catch (e) {}
    }
    if (user) {
      setUser(user)
    }

    toast.add({
      title: 'Success',
      description: `Welcome back, ${user?.name || 'User'}!`,
      color: 'success'
    })

    const hasAdminRole = user && (
      user.role === 'admin' ||
      (Array.isArray(user.roles) && user.roles.some((r: any) => r.name === 'admin' || r === 'admin'))
    )

    if (hasAdminRole) {
      router.push('/admin')
    } else {
      router.push('/dashboard')
    }
  } else if (event.data?.type === 'OAUTH_AUTH_ERROR') {
    toast.add({
      title: 'Authentication Failed',
      description: event.data.error || 'Could not authenticate with provider.',
      color: 'error'
    })
  }
}

onMounted(() => {
  window.addEventListener('message', handleOAuthMessage)
})

onUnmounted(() => {
  window.removeEventListener('message', handleOAuthMessage)
})

const providers = [{
  label: 'Google',
  icon: 'i-simple-icons-google',
  onClick: () => openOAuthPopup('google')
}, {
  label: 'GitHub',
  icon: 'i-simple-icons-github',
  onClick: () => openOAuthPopup('github')
}]

const schema = z.object({
  email: z.email('Invalid email'),
  password: z.string().min(8, 'Must be at least 8 characters')
})

type Schema = z.output<typeof schema>

async function onSubmit(payload: FormSubmitEvent<Schema>) {
  isLoading.value = true
  
  try {
    const user = await login({
      email: payload.data.email,
      password: payload.data.password,
      remember: payload.data.remember
    })
    
    toast.add({ 
      title: 'Success', 
      description: 'Welcome back to the platform.', 
      color: 'success' 
    })
    
    const hasAdminRole = user && (
      user.role === 'admin' ||
      (Array.isArray(user.roles) && user.roles.some((r: any) => r.name === 'admin' || r === 'admin'))
    )
    if (hasAdminRole) {
      await navigateTo('/admin')
    } else {
      await navigateTo('/dashboard')
    }

  } catch (error: any) {
    const errorMsg = error.data?.message || error.message || (error.statusCode ? `Server returned HTTP ${error.statusCode}` : 'Unable to connect to the backend API server. Please check that your API server is running.')
    toast.add({ 
      title: 'Login Failed', 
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
      title="Welcome back"
      icon="i-lucide-lock"
      :loading="isLoading"
      @submit="onSubmit"
    >
      <template #description>
        Don't have an account? <NuxtLink to="/signup" class="text-primary font-medium hover:underline">Sign up</NuxtLink>.
      </template>

      <template #password-hint>
        <NuxtLink to="/forgot-password" class="text-primary text-xs font-medium hover:underline">Forgot password?</NuxtLink>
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
          By signing in, you agree to our <NuxtLink to="/terms" class="underline hover:text-gray-700">Terms of Service</NuxtLink> and <NuxtLink to="/privacy" class="underline hover:text-gray-700">Privacy Policy</NuxtLink>.
        </p>
      </template>
    </UAuthForm>
  </div>
</template>