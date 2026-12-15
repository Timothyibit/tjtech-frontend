<script setup lang="ts">
import * as z from 'zod'
import type { FormError, FormSubmitEvent } from '@nuxt/ui'
import { onMounted, reactive, ref } from 'vue'

const config = useRuntimeConfig()
const toast = useToast()
const { user, getStoredToken } = useUserSession()

const passwordSchema = z.object({
  current: z.string().min(6, 'Must be at least 6 characters'),
  new: z.string().min(8, 'Must be at least 8 characters')
})

type PasswordSchema = z.output<typeof passwordSchema>

const password = reactive<Partial<PasswordSchema>>({
  current: '',
  new: ''
})

const validate = (state: Partial<PasswordSchema>): FormError[] => {
  const errors: FormError[] = []
  if (state.current && state.new && state.current === state.new) {
    errors.push({ name: 'new', message: 'New password must be different from current password' })
  }
  return errors
}

const isUpdating = ref(false)
const isDeleteModalOpen = ref(false)
const twoFactorEnabled = ref(false)
const isSavingTwoFactor = ref(false)

function authHeaders(): Record<string, string> {
  const token = getStoredToken()
  return {
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  }
}

onMounted(async () => {
  try {
    const res = await $fetch<{ enforce_admin_2fa?: boolean }>(`${config.public.apiBaseUrl}/v1/admin/settings/security`, {
      headers: authHeaders(),
      credentials: 'include'
    })
    twoFactorEnabled.value = Boolean(res?.enforce_admin_2fa)
  } catch {
    // Keep default when backend is unreachable
  }
})

async function onUpdatePassword(event: FormSubmitEvent<PasswordSchema>) {
  isUpdating.value = true
  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/user/password`, {
      method: 'PUT',
      headers: authHeaders(),
      credentials: 'include',
      body: {
        current_password: event.data.current,
        password: event.data.new,
        password_confirmation: event.data.new
      }
    })

    password.current = ''
    password.new = ''

    toast.add({
      title: 'Password Updated',
      description: 'Your administrative account password has been changed successfully.',
      icon: 'i-lucide-shield-check',
      color: 'success'
    })
  } catch (error: any) {
    toast.add({
      title: 'Update Failed',
      description: error?.response?._data?.message || error?.data?.message || 'Could not update password. Please check your current password.',
      color: 'error'
    })
  } finally {
    isUpdating.value = false
  }
}

function promptDeleteAccount() {
  isDeleteModalOpen.value = true
}

async function onToggle2FA(val: boolean) {
  const previous = twoFactorEnabled.value
  twoFactorEnabled.value = val
  isSavingTwoFactor.value = true
  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/admin/settings/security`, {
      method: 'PUT',
      headers: authHeaders(),
      credentials: 'include',
      body: { enforce_admin_2fa: val }
    })
    toast.add({
      title: 'Two-Factor Authentication Policy Updated',
      description: val ? '2FA enforcement for administrators is enabled.' : '2FA enforcement for administrators is disabled.',
      color: val ? 'success' : 'warning'
    })
  } catch (error: any) {
    twoFactorEnabled.value = previous
    toast.add({
      title: 'Save Failed',
      description: error?.response?._data?.message || error?.data?.message || 'Could not update 2FA enforcement setting.',
      color: 'error'
    })
  } finally {
    isSavingTwoFactor.value = false
  }
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <TwoFactorSetupCard />

    <UPageCard
      title="Change Password"
      description="Update your T-J Tech administrative password regularly to maintain platform security."
      variant="subtle"
    >
      <UForm
        :schema="passwordSchema"
        :state="password"
        :validate="validate"
        class="flex flex-col gap-4 max-w-sm"
        @submit="onUpdatePassword"
      >
        <UFormField name="current" label="Current Password" required>
          <UInput
            v-model="password.current"
            type="password"
            placeholder="Enter current password"
            autocomplete="current-password"
            class="w-full"
          />
        </UFormField>

        <UFormField name="new" label="New Password" required>
          <UInput
            v-model="password.new"
            type="password"
            placeholder="Enter at least 8 characters"
            autocomplete="new-password"
            class="w-full"
          />
        </UFormField>

        <UButton
          label="Update Password"
          class="w-fit"
          type="submit"
          color="primary"
          :loading="isUpdating"
        />
      </UForm>
    </UPageCard>

    <UPageCard
      title="Organization 2FA Policy"
      description="Require all users with Administrator and Owner privileges to configure two-factor authentication."
      variant="subtle"
    >
      <div class="flex items-center justify-between py-2">
        <div>
          <p class="font-medium text-highlighted">Enforce 2FA Authentication</p>
          <p class="text-sm text-muted">Required for all users with Administrator and Owner privileges.</p>
        </div>
        <USwitch
          :model-value="twoFactorEnabled"
          @update:model-value="onToggle2FA"
        />
      </div>
    </UPageCard>

    <UPageCard
      title="Active Sessions"
      description="Current logged-in administrative consoles."
      variant="subtle"
    >
      <div class="flex items-center justify-between py-2">
        <div class="flex items-center gap-3">
          <UIcon name="i-lucide-laptop" class="size-6 text-primary" />
          <div>
            <p class="text-sm font-medium text-highlighted">Current Device & Session</p>
            <p class="text-xs text-muted">Authenticated via {{ user?.email }}</p>
          </div>
        </div>
        <UBadge color="success" variant="subtle">Active Now</UBadge>
      </div>
    </UPageCard>

    <UPageCard
      title="Account Termination"
      description="Permanent account deletion policy for T-J Tech administrative members."
      class="bg-linear-to-tl from-error/10 from-5% to-default"
    >
      <template #footer>
        <UButton
          label="Delete account"
          color="error"
          icon="i-lucide-alert-triangle"
          @click="promptDeleteAccount"
        />
      </template>
    </UPageCard>

    <UModal v-model:open="isDeleteModalOpen" title="Account Deletion Guard" description="Administrative security notice.">
      <template #body>
        <div class="flex flex-col gap-3">
          <p class="text-sm text-muted">
            The account <strong class="text-highlighted">{{ user?.email }}</strong> is registered as an Administrative Owner of this T-J Technologies deployment.
          </p>
          <p class="text-sm text-warning-500">
            Primary owner accounts cannot be self-deleted. You must first transfer platform ownership to another administrator in the Members tab.
          </p>
        </div>
      </template>
      <template #footer>
        <div class="flex justify-end w-full">
          <UButton label="Understood" color="neutral" @click="isDeleteModalOpen = false" />
        </div>
      </template>
    </UModal>
  </div>
</template>
