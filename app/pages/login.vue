<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import { computed, onMounted, onUnmounted, ref } from 'vue'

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
const {
  login,
  setUser,
  setAuthToken,
  isAdmin,
  loggedIn,
  hasPendingTwoFactor,
  fetchUser,
  checkTwoFactorSession,
  verifyTwoFactorChallenge,
  clearSession,
  getStoredToken,
  authStatus
} = useUserSession()

const isLoading = ref(false)
const twoFactorCode = ref('')
const twoFactorError = ref('')
const isVerifyingTwoFactor = ref(false)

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
    return 'We could not verify your session right now. Please try again in a moment.'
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
        description: 'Please allow popups or open the sign-in window directly.',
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

const verifyAccountSecurity = (u: Record<string, unknown> | null | undefined): boolean => {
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
    const needs2FA = await checkTwoFactorSession(token)

    if (needs2FA) {
      twoFactorCode.value = ''
      twoFactorError.value = ''
      toast.add({
        title: 'Two-Factor Verification Required',
        description: 'Enter the 6-digit code from your authenticator app to finish signing in.',
        color: 'info'
      })
      return
    }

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
        title: 'Connection Issue',
        description: 'We could not reach our servers right now. Please try again in a moment.',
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
  type: 'button' as const,
  onClick: () => openOAuthPopup('google')
}, {
  label: 'GitHub',
  icon: 'i-simple-icons-github',
  type: 'button' as const,
  onClick: () => openOAuthPopup('github')
}]

const schema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Invalid email'),
  password: z.string().min(1, 'Password is required')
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

    if (hasPendingTwoFactor.value) {
      twoFactorCode.value = ''
      twoFactorError.value = ''
      toast.add({
        title: 'Two-Factor Verification Required',
        description: 'Enter the 6-digit code from your authenticator app or a recovery code.',
        color: 'info'
      })
      return
    }

    toast.add({
      title: 'Success',
      description: 'Welcome back to the platform.',
      color: 'success'
    })

    await navigatePostAuth()
  } catch (error: unknown) {
    const errObj = error as { data?: { message?: string }, message?: string, statusCode?: number }
    const errorMsg = errObj.data?.message || errObj.message || (errObj.statusCode ? `Unable to sign in right now (error ${errObj.statusCode}).` : 'Unable to connect right now. Please check your connection and try again.')
    toast.add({
      title: 'Login Failed',
      description: errorMsg,
      color: 'error'
    })
  } finally {
    isLoading.value = false
  }
}

async function onVerifyTwoFactor() {
  const code = twoFactorCode.value.trim()
  if (!code) {
    twoFactorError.value = 'Please enter a 6-digit authenticator code or recovery code.'
    return
  }

  twoFactorError.value = ''
  isVerifyingTwoFactor.value = true

  try {
    const result = await verifyTwoFactorChallenge(code)
    toast.add({
      title: 'Signed In',
      description: result.usedRecoveryCode
        ? `Recovery code accepted. You have ${result.remainingRecoveryCodes ?? 0} recovery codes remaining.`
        : 'Two-factor authentication verified.',
      color: 'success'
    })
    await navigatePostAuth()
  } catch (err: unknown) {
    const errObj = err as { response?: { _data?: { message?: string } }, data?: { message?: string, statusMessage?: string }, statusMessage?: string, message?: string }
    twoFactorError.value = errObj?.response?._data?.message || errObj?.data?.message || errObj?.data?.statusMessage || errObj?.statusMessage || errObj?.message || 'Invalid verification code.'
  } finally {
    isVerifyingTwoFactor.value = false
  }
}

async function cancelTwoFactorLogin() {
  twoFactorCode.value = ''
  twoFactorError.value = ''
  await clearSession(false)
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

    <UCard
      v-if="hasPendingTwoFactor"
      class="w-full max-w-md shadow-sm"
    >
      <template #header>
        <div class="flex items-center gap-3">
          <div class="p-2.5 rounded-lg bg-primary/10 text-primary">
            <UIcon
              name="i-lucide-shield-check"
              class="w-5 h-5"
            />
          </div>
          <div>
            <h1 class="text-lg font-semibold text-gray-900 dark:text-white">
              Two-Factor Verification
            </h1>
            <p class="text-xs text-gray-500 dark:text-gray-400">
              Enter your 6-digit authenticator code or one-time backup recovery code.
            </p>
          </div>
        </div>
      </template>

      <form
        class="space-y-4"
        @submit.prevent="onVerifyTwoFactor"
      >
        <UAlert
          v-if="twoFactorError"
          color="error"
          variant="subtle"
          icon="i-lucide-alert-circle"
          :description="twoFactorError"
        />

        <UFormField
          label="Verification or Recovery Code"
          required
        >
          <UInput
            v-model="twoFactorCode"
            placeholder="000000 or XXXX-XXXX"
            autocomplete="one-time-code"
            icon="i-lucide-key-round"
            class="w-full font-mono tracking-wider"
          />
        </UFormField>

        <div class="flex items-center justify-between gap-3 pt-1">
          <UButton
            type="button"
            color="neutral"
            variant="ghost"
            label="Use another account"
            @click="cancelTwoFactorLogin"
          />
          <UButton
            type="submit"
            color="primary"
            icon="i-lucide-check"
            :loading="isVerifyingTwoFactor"
            label="Verify & Continue"
          />
        </div>
      </form>
    </UCard>

    <UAuthForm
      v-else
      :fields="fields"
      :schema="schema"
      :providers="providers"
      title="Welcome back"
      icon="i-lucide-lock"
      :loading="isLoading"
      @submit="onSubmit"
    >
      <template #description>
        Don't have an account? <NuxtLink
          to="/signup"
          class="text-primary font-medium hover:underline"
        >Sign up</NuxtLink>.
      </template>

      <template #password-hint>
        <NuxtLink
          to="/forgot-password"
          class="text-primary text-xs font-medium hover:underline"
        >Forgot password?</NuxtLink>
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
          By signing in, you agree to our <NuxtLink
            to="/terms"
            class="underline hover:text-gray-700"
          >Terms of Service</NuxtLink> and <NuxtLink
            to="/privacy"
            class="underline hover:text-gray-700"
          >Privacy Policy</NuxtLink>.
        </p>
      </template>
    </UAuthForm>
  </div>
</template>
