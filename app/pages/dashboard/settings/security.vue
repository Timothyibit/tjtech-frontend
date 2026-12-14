<script setup lang="ts">
import * as z from 'zod'
import type { FormError, FormSubmitEvent } from '@nuxt/ui'
import QRCode from 'qrcode'
import { computed, onMounted, reactive, ref } from 'vue'

const config = useRuntimeConfig()
const toast = useToast()
const { getStoredToken, clearSession, checkTwoFactorSession } = useUserSession()

const passwordSchema = z.object({
  current: z.string().min(1, 'Please enter your current password'),
  new: z.string().min(8, 'New password must be at least 8 characters')
})

type PasswordSchema = z.output<typeof passwordSchema>

const password = reactive<Partial<PasswordSchema>>({
  current: '',
  new: ''
})

const validate = (state: Partial<PasswordSchema>): FormError[] => {
  const errors: FormError[] = []
  if (state.current && state.new && state.current === state.new) {
    errors.push({ name: 'new', message: 'The new password must be different from the current one.' })
  }
  return errors
}

const isSubmitting = ref(false)
const isDeleteModalOpen = ref(false)
const isDeleting = ref(false)

interface TwoFactorStatus {
  enabled: boolean
  pendingSetup: boolean
  verifiedForSession: boolean
  remainingRecoveryCodes: number
  enabledAt: string | null
  enforcedForAdmin?: boolean
  requiresSetup?: boolean
}

interface TwoFactorSetupResponse {
  otpauthUri: string
  manualKey: string
  issuer: string
  accountName: string
}

interface TwoFactorSetupPayload extends TwoFactorSetupResponse {
  qrDataUrl: string
}

const twoFactorStatus = ref<TwoFactorStatus>({
  enabled: false,
  pendingSetup: false,
  verifiedForSession: true,
  remainingRecoveryCodes: 0,
  enabledAt: null
})
const isLoadingTwoFactor = ref(true)
const isStartingSetup = ref(false)
const isConfirmingSetup = ref(false)
const setupData = ref<TwoFactorSetupPayload | null>(null)
const confirmCode = ref('')
const recoveryCodes = ref<string[]>([])

const isRegenerateModalOpen = ref(false)
const regenerateCode = ref('')
const isRegenerating = ref(false)

const isDisableModalOpen = ref(false)
const disableCode = ref('')
const isDisabling = ref(false)

const formattedEnabledAt = computed(() => {
  if (!twoFactorStatus.value.enabledAt) return null
  try {
    return new Date(twoFactorStatus.value.enabledAt).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  } catch {
    return null
  }
})

function extractErrorMessage(err: unknown, fallback: string): string {
  const errObj = err as {
    data?: { message?: string, statusMessage?: string }
    response?: { _data?: { message?: string } }
    statusMessage?: string
    message?: string
  }
  return errObj?.response?._data?.message || errObj?.data?.message || errObj?.data?.statusMessage || errObj?.statusMessage || errObj?.message || fallback
}

function authHeaders(): Record<string, string> {
  const token = getStoredToken()
  return {
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  }
}

async function fetchTwoFactorStatus() {
  const token = getStoredToken()
  if (!token) {
    isLoadingTwoFactor.value = false
    return
  }

  isLoadingTwoFactor.value = true
  try {
    const res = await $fetch<TwoFactorStatus>(`${config.public.apiBaseUrl}/v1/user/2fa/status`, {
      headers: authHeaders(),
      credentials: 'include'
    })
    twoFactorStatus.value = res
  } catch {
    // Keep default status on transient failure
  } finally {
    isLoadingTwoFactor.value = false
  }
}

async function startTwoFactorSetup() {
  isStartingSetup.value = true
  recoveryCodes.value = []
  confirmCode.value = ''

  try {
    const res = await $fetch<TwoFactorSetupResponse>(`${config.public.apiBaseUrl}/v1/user/2fa/setup`, {
      method: 'POST',
      headers: authHeaders(),
      credentials: 'include'
    })
    const qrDataUrl = await QRCode.toDataURL(res.otpauthUri, { width: 220, margin: 1 })
    setupData.value = {
      ...res,
      qrDataUrl
    }
  } catch (err: unknown) {
    toast.add({
      title: 'Setup Error',
      description: extractErrorMessage(err, 'Unable to start two-factor setup.'),
      color: 'error'
    })
  } finally {
    isStartingSetup.value = false
  }
}

function cancelTwoFactorSetup() {
  setupData.value = null
  confirmCode.value = ''
}

async function confirmTwoFactorSetup() {
  const code = confirmCode.value.trim()
  if (!/^\d{6}$/.test(code.replace(/\s+/g, ''))) {
    toast.add({
      title: 'Invalid Code',
      description: 'Enter the 6-digit verification code displayed in your authenticator app.',
      color: 'error'
    })
    return
  }

  isConfirmingSetup.value = true
  try {
    const res = await $fetch<{ enabled: boolean, recoveryCodes: string[] }>(`${config.public.apiBaseUrl}/v1/user/2fa/confirm`, {
      method: 'POST',
      headers: authHeaders(),
      credentials: 'include',
      body: { code }
    })

    setupData.value = null
    confirmCode.value = ''
    recoveryCodes.value = res.recoveryCodes || []
    await fetchTwoFactorStatus()
    await checkTwoFactorSession()

    toast.add({
      title: '2FA Enabled',
      description: 'Two-factor authentication is now protecting your account. Save your recovery codes.',
      color: 'success'
    })
  } catch (err: unknown) {
    toast.add({
      title: 'Verification Failed',
      description: extractErrorMessage(err, 'Invalid 6-digit code.'),
      color: 'error'
    })
  } finally {
    isConfirmingSetup.value = false
  }
}

async function handleRegenerateCodes() {
  const code = regenerateCode.value.trim()
  if (!code) {
    toast.add({ title: 'Code Required', description: 'Enter your current 6-digit authenticator code.', color: 'warning' })
    return
  }

  isRegenerating.value = true
  try {
    const res = await $fetch<{ recoveryCodes: string[] }>(`${config.public.apiBaseUrl}/v1/user/2fa/recovery-codes`, {
      method: 'POST',
      headers: authHeaders(),
      credentials: 'include',
      body: { code }
    })

    recoveryCodes.value = res.recoveryCodes || []
    isRegenerateModalOpen.value = false
    regenerateCode.value = ''
    await fetchTwoFactorStatus()

    toast.add({
      title: 'Recovery Codes Regenerated',
      description: 'Previous backup codes are now invalid. Save the new set securely.',
      color: 'success'
    })
  } catch (err: unknown) {
    toast.add({
      title: 'Regeneration Failed',
      description: extractErrorMessage(err, 'Invalid verification code.'),
      color: 'error'
    })
  } finally {
    isRegenerating.value = false
  }
}

async function handleDisableTwoFactor() {
  const code = disableCode.value.trim()
  if (!code) {
    toast.add({ title: 'Code Required', description: 'Enter a 6-digit authenticator code or recovery code.', color: 'warning' })
    return
  }

  isDisabling.value = true
  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/user/2fa/disable`, {
      method: 'POST',
      headers: authHeaders(),
      credentials: 'include',
      body: { code }
    })

    isDisableModalOpen.value = false
    disableCode.value = ''
    recoveryCodes.value = []
    setupData.value = null
    await fetchTwoFactorStatus()
    await checkTwoFactorSession()

    toast.add({
      title: '2FA Disabled',
      description: 'Two-factor authentication has been turned off.',
      color: 'neutral'
    })
  } catch (err: unknown) {
    toast.add({
      title: 'Disable Failed',
      description: extractErrorMessage(err, 'Could not disable 2FA with that code.'),
      color: 'error'
    })
  } finally {
    isDisabling.value = false
  }
}

async function copyText(text: string, label: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast.add({ title: 'Copied', description: `${label} copied to clipboard.`, color: 'success' })
  } catch {
    toast.add({ title: 'Copy Failed', description: 'Could not access clipboard.', color: 'warning' })
  }
}

onMounted(() => {
  void fetchTwoFactorStatus()
})

async function onSubmit(event: FormSubmitEvent<PasswordSchema>) {
  isSubmitting.value = true
  const token = getStoredToken()
  try {
    const res = await $fetch<{ message?: string }>(`${config.public.apiBaseUrl}/v1/user/password`, {
      method: 'PUT',
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      credentials: 'include',
      body: {
        current_password: event.data.current,
        password: event.data.new,
        password_confirmation: event.data.new
      }
    })

    toast.add({ title: 'Security Updated', description: res?.message || 'Password changed successfully.', color: 'success' })
    password.current = ''
    password.new = ''
  } catch (err: unknown) {
    const errObj = err as { response?: { _data?: { message?: string } }, data?: { message?: string } }
    toast.add({
      title: 'Update Failed',
      description: errObj?.response?._data?.message || errObj?.data?.message || 'Check your current password and try again.',
      color: 'error'
    })
  } finally {
    isSubmitting.value = false
  }
}

async function handleDeleteAccount() {
  isDeleting.value = true
  const token = getStoredToken()
  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/user`, {
      method: 'DELETE',
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      credentials: 'include'
    })
    isDeleteModalOpen.value = false
    await clearSession()
  } catch (err: unknown) {
    const errObj = err as { response?: { _data?: { message?: string } } }
    toast.add({
      title: 'Account Deletion Unavailable',
      description: errObj?.response?._data?.message || 'Self-service account deletion is not enabled on the backend API yet.',
      color: 'error'
    })
  } finally {
    isDeleting.value = false
  }
}
</script>

<template>
  <div class="space-y-6">
    <!-- Two-Factor Authentication Card -->
    <UCard :ui="{ ring: 'ring-1 ring-gray-200 dark:ring-gray-800', shadow: 'shadow-sm' }">
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="flex items-center gap-2.5">
              <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
                Two-Factor Authentication (2FA)
              </h3>
              <UBadge
                :color="twoFactorStatus.enabled ? 'success' : 'neutral'"
                variant="subtle"
              >
                {{ twoFactorStatus.enabled ? 'Enabled' : 'Disabled' }}
              </UBadge>
            </div>
            <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Protect your account with a 6-digit verification code from an authenticator app (Google Authenticator, 1Password, Authy).
            </p>
          </div>
        </div>
      </template>

      <div
        v-if="isLoadingTwoFactor"
        class="space-y-3 py-2"
      >
        <USkeleton class="h-12 w-full rounded-lg" />
        <USkeleton class="h-8 w-40 rounded-lg" />
      </div>

      <!-- Freshly generated backup recovery codes banner -->
      <div
        v-else-if="recoveryCodes.length > 0"
        class="space-y-4"
      >
        <UAlert
          color="warning"
          variant="subtle"
          icon="i-lucide-key-round"
          title="Save Your One-Time Recovery Codes"
          description="Store these codes in a safe place. Each code can only be used once if you lose access to your authenticator app."
        />

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 p-4 rounded-xl bg-gray-50 dark:bg-gray-900/70 border border-gray-200 dark:border-gray-800 font-mono text-sm">
          <div
            v-for="rc in recoveryCodes"
            :key="rc"
            class="px-2.5 py-1.5 rounded bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-center font-semibold tracking-wider"
          >
            {{ rc }}
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <UButton
            color="primary"
            variant="outline"
            icon="i-lucide-copy"
            label="Copy All Codes"
            @click="copyText(recoveryCodes.join('\n'), 'Recovery codes')"
          />
          <UButton
            color="neutral"
            variant="subtle"
            label="I have saved these codes"
            @click="recoveryCodes = []"
          />
        </div>
      </div>

      <!-- Pending QR Enrollment Flow -->
      <div
        v-else-if="setupData"
        class="space-y-6"
      >
        <div class="flex flex-col sm:flex-row items-start gap-6">
          <div class="p-3 bg-white rounded-xl border border-gray-200 shadow-xs shrink-0 mx-auto sm:mx-0">
            <img
              :src="setupData.qrDataUrl"
              alt="Two-Factor Authenticator QR Code"
              class="w-44 h-44 block"
            >
          </div>

          <div class="space-y-3 flex-1 min-w-0">
            <p class="text-sm font-medium text-gray-900 dark:text-white">
              1. Scan this QR code with your authenticator app
            </p>
            <p class="text-xs text-gray-500 dark:text-gray-400">
              Can't scan the QR code? Enter this setup key manually as a time-based (TOTP) token for {{ setupData.issuer }}:
            </p>

            <div class="flex items-center gap-2">
              <code class="px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-xs font-mono tracking-wider break-all">
                {{ setupData.manualKey }}
              </code>
              <UButton
                color="neutral"
                variant="ghost"
                size="xs"
                icon="i-lucide-copy"
                aria-label="Copy setup key"
                @click="copyText(setupData.manualKey, 'Setup key')"
              />
            </div>

            <div class="pt-2 space-y-3">
              <p class="text-sm font-medium text-gray-900 dark:text-white">
                2. Enter the 6-digit code to activate 2FA
              </p>

              <form
                class="flex flex-wrap items-center gap-3"
                @submit.prevent="confirmTwoFactorSetup"
              >
                <UInput
                  v-model="confirmCode"
                  placeholder="000000"
                  maxlength="6"
                  autocomplete="one-time-code"
                  class="w-40 font-mono tracking-widest"
                />
                <UButton
                  type="submit"
                  color="primary"
                  icon="i-lucide-shield-check"
                  :loading="isConfirmingSetup"
                  label="Verify & Activate"
                />
                <UButton
                  type="button"
                  color="neutral"
                  variant="ghost"
                  label="Cancel"
                  @click="cancelTwoFactorSetup"
                />
              </form>
            </div>
          </div>
        </div>
      </div>

      <!-- Active / Disabled summary view -->
      <div
        v-else
        class="space-y-4"
      >
        <template v-if="twoFactorStatus.enabled">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-900/50">
            <div class="space-y-1">
              <p class="text-sm font-medium text-gray-900 dark:text-white">
                Authenticator app protection is active
                <span
                  v-if="formattedEnabledAt"
                  class="text-xs font-normal text-gray-500"
                >
                  (since {{ formattedEnabledAt }})
                </span>
              </p>
              <p class="text-xs text-gray-600 dark:text-gray-400">
                Backup recovery codes remaining: <span class="font-semibold">{{ twoFactorStatus.remainingRecoveryCodes }}</span> of 8
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <UButton
              color="neutral"
              variant="outline"
              icon="i-lucide-refresh-cw"
              label="Regenerate Recovery Codes"
              @click="isRegenerateModalOpen = true"
            />
            <UButton
              color="error"
              variant="subtle"
              icon="i-lucide-shield-off"
              label="Disable 2FA"
              @click="isDisableModalOpen = true"
            />
          </div>
        </template>

        <template v-else>
          <p class="text-sm text-gray-600 dark:text-gray-400">
            Add an extra layer of account security by requiring a 6-digit verification code when signing in.
          </p>
          <UButton
            color="primary"
            icon="i-lucide-shield-plus"
            :loading="isStartingSetup"
            label="Enable Two-Factor Authentication"
            @click="startTwoFactorSetup"
          />
        </template>
      </div>
    </UCard>

    <!-- Password Update Card -->
    <UCard :ui="{ ring: 'ring-1 ring-gray-200 dark:ring-gray-800', shadow: 'shadow-sm' }">
      <template #header>
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
          Change Password
        </h3>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Ensure your account uses a long, random password to stay secure.
        </p>
      </template>

      <UForm
        :schema="passwordSchema"
        :state="password"
        :validate="validate"
        class="flex flex-col gap-6 max-w-sm"
        @submit="onSubmit"
      >
        <UFormField
          name="current"
          label="Current Password"
          required
        >
          <UInput
            v-model="password.current"
            type="password"
            placeholder="••••••••"
            class="w-full"
          />
        </UFormField>

        <UFormField
          name="new"
          label="New Password"
          required
        >
          <UInput
            v-model="password.new"
            type="password"
            placeholder="••••••••"
            class="w-full"
          />
        </UFormField>

        <UButton
          label="Update Password"
          type="submit"
          color="primary"
          :loading="isSubmitting"
          class="w-fit"
        />
      </UForm>
    </UCard>

    <!-- Danger Zone Card -->
    <UCard
      :ui="{ ring: 'ring-1 ring-red-200 dark:ring-red-900', shadow: 'shadow-sm' }"
      class="bg-red-50/30 dark:bg-red-900/10"
    >
      <template #header>
        <h3 class="text-lg font-semibold text-red-600 dark:text-red-400">
          Danger Zone
        </h3>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Once you delete your account, there is no going back. Please be certain.
        </p>
      </template>

      <UButton
        label="Delete account"
        color="error"
        variant="solid"
        @click="isDeleteModalOpen = true"
      />
    </UCard>

    <!-- Regenerate Recovery Codes Modal -->
    <UModal
      v-model:open="isRegenerateModalOpen"
      title="Regenerate Recovery Codes"
      description="Enter your current 6-digit authenticator code to generate 8 fresh backup codes. Existing unused codes will stop working."
    >
      <template #body>
        <UFormField
          label="6-Digit Authenticator Code"
          required
        >
          <UInput
            v-model="regenerateCode"
            placeholder="000000"
            maxlength="6"
            autocomplete="one-time-code"
            class="w-full font-mono tracking-widest"
          />
        </UFormField>
      </template>
      <template #footer>
        <div class="flex justify-end gap-2 w-full">
          <UButton
            label="Cancel"
            color="neutral"
            variant="subtle"
            @click="isRegenerateModalOpen = false"
          />
          <UButton
            label="Generate New Codes"
            color="primary"
            :loading="isRegenerating"
            @click="handleRegenerateCodes"
          />
        </div>
      </template>
    </UModal>

    <!-- Disable 2FA Modal -->
    <UModal
      v-model:open="isDisableModalOpen"
      title="Disable Two-Factor Authentication"
      description="Enter a 6-digit authenticator code or one of your recovery codes to turn off 2FA."
    >
      <template #body>
        <UFormField
          label="Authenticator or Recovery Code"
          required
        >
          <UInput
            v-model="disableCode"
            placeholder="000000 or XXXX-XXXX"
            autocomplete="one-time-code"
            class="w-full font-mono tracking-wider"
          />
        </UFormField>
      </template>
      <template #footer>
        <div class="flex justify-end gap-2 w-full">
          <UButton
            label="Cancel"
            color="neutral"
            variant="subtle"
            @click="isDisableModalOpen = false"
          />
          <UButton
            label="Disable 2FA"
            color="error"
            :loading="isDisabling"
            @click="handleDisableTwoFactor"
          />
        </div>
      </template>
    </UModal>

    <!-- Delete Account Modal -->
    <UModal
      v-model:open="isDeleteModalOpen"
      title="Delete Account"
      description="This will revoke access to all paid downloads permanently."
    >
      <template #footer>
        <div class="flex justify-end gap-2 w-full">
          <UButton
            label="Cancel"
            color="neutral"
            variant="subtle"
            @click="isDeleteModalOpen = false"
          />
          <UButton
            label="Yes, Delete Account"
            color="error"
            :loading="isDeleting"
            @click="handleDeleteAccount"
          />
        </div>
      </template>
    </UModal>
  </div>
</template>
