<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import { computed, onMounted, onUnmounted } from 'vue'

definePageMeta({
  layout: 'auth'
})

useSeoMeta({
  title: 'Sign in to your account',
  description: 'Enter your credentials to access your account.'
})

const toast = useToast()
const router = useRouter()
const route = useRoute()
const { login, setUser, setAuthToken, isAdmin, loggedIn, fetchUser, getStoredToken, authStatus } = useUserSession()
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

const errorBanner = computed(() => {
  const err = route.query.error ? String(route.query.error) : ''
  if (err === 'backend_unavailable' || authStatus.value === 'backend_unavailable') {
    return 'Unable to verify your session because the backend server is currently unreachable. Please try again once the server is online.'
  }
  if (err === 'session_expired') {
    return 'Your session has expired or is no longer valid. Please sign in again.'
  }
  if (err === 'account_suspended') {
    return 'This account has been suspended across all login channels. Please contact support.'
  }
  if (err === 'admin_channel_restricted') {
    return 'Administrators must log in directly with their primary credentials.'
  }
  if (err === 'auth_failed') {
    return 'The authentication process could not be completed. Please try again.'
  }
  return ''
})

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
    window.open(url, '_blank')
  }
}

const verifyAccountSecurity = (u: any): boolean => {
  if (u && (u.status === 'suspended' || u.status === 'banned' || u.is_active === false || u.is_active === 0)) {
    toast.add({
      title: 'Account Suspended',
      description: 'Your account has been suspended by an administrator. Please contact support.',
      color: 'error'
    })
    return false
  }
  return true
}

const navigatePostAuth = async () => {
  const redirectTarget = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
    ? route.query.redirect
    : null

  if (redirectTarget && (!redirectTarget.startsWith('/admin') || isAdmin.value)) {
    await router.push(redirectTarget)
    return
  }

  await router.push(isAdmin.value ? '/admin' : '/dashboard')
}

// Listen for postMessage handshake from the popup window
const handleOAuthMessage = async (event: MessageEvent) => {
  if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
    const { token, user } = event.data

    if (!verifyAccountSecurity(user)) {
      return
    }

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
      title: 'Success',
      description: `Welcome back, ${user.name || 'User'}!`,
      color: 'success'
    })

    await navigatePostAuth()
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

  if (!route.query.error && getStoredToken()) {
    await fetchUser()
    if (loggedIn.value) {
      await navigatePostAuth()
      return
    }
  }

  if (route.query.error) {
    const err = String(route.query.error)
    if (err === 'account_suspended') {
      toast.add({
        title: 'Account Suspended',
        description: 'This account has been suspended across all login channels. Please contact support.',
        color: 'error'
      })
    } else if (err === 'admin_channel_restricted') {
      toast.add({
        title: 'Access Restricted',
        description: 'Administrators must log in directly with their primary credentials.',
        color: 'error'
      })
    } else if (err === 'auth_failed') {
      toast.add({
        title: 'Sign In Failed',
        description: 'The authentication process could not be completed. Please try again.',
        color: 'error'
      })
    } else if (err === 'backend_unavailable') {
      toast.add({
        title: 'Backend Unreachable',
        description: 'Cannot verify session while the backend API server is offline.',
        color: 'error'
      })
    } else if (err === 'session_expired') {
      toast.add({
        title: 'Session Expired',
        description: 'Please sign in again to continue.',
        color: 'warning'
      })
    }
  }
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
    const authenticatedUser = await login({
      email: payload.data.email,
      password: payload.data.password,
      remember: payload.data.remember
    })

    if (!verifyAccountSecurity(authenticatedUser)) {
      setAuthToken(null)
      return
    }

    toast.add({
      title: 'Success',
      description: 'Welcome back to the platform.',
      color: 'success'
    })

    await navigatePostAuth()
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
    <UAlert
      v-if="errorBanner"
      color="error"
      variant="subtle"
      icon="i-lucide-alert-triangle"
      :description="errorBanner"
      class="w-full max-w-md"
    />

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
