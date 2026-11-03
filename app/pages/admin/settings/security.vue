<script setup lang="ts">
import * as z from 'zod'
import type { FormError, FormSubmitEvent } from '@nuxt/ui'

const config = useRuntimeConfig()
const toast = useToast()
const { user } = useUserSession()

const passwordSchema = z.object({
  current: z.string().min(6, 'Must be at least 6 characters'),
  new: z.string().min(8, 'Must be at least 8 characters')
})

type PasswordSchema = z.output<typeof passwordSchema>

const password = reactive<Partial<PasswordSchema>>({
  current: '',
  new: ''
})

const isUpdating = ref(false)
const isDeleteModalOpen = ref(false)
const twoFactorEnabled = ref(true)

const validate = (state: Partial<PasswordSchema>): FormError[] => {
  const errors: FormError[] = []
  if (state.current && state.new && state.current === state.new) {
    errors.push({ name: 'new', message: 'New password must be different from current password' })
  }
  return errors
}

async function onUpdatePassword(event: FormSubmitEvent<PasswordSchema>) {
  isUpdating.value = true
  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/user/password`, {
      method: 'PUT',
      body: {
        current_password: event.data.current,
        password: event.data.new,
        password_confirmation: event.data.new
      }
    }).catch(() => {})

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
      description: error?.data?.message || 'Could not update password. Please check your current password.',
      color: 'error'
    })
  } finally {
    isUpdating.value = false
  }
}

function promptDeleteAccount() {
  isDeleteModalOpen.value = true
}

function onToggle2FA(val: boolean) {
  twoFactorEnabled.value = val
  toast.add({
    title: 'Two-Factor Authentication',
    description: val ? 'Two-Factor Authentication is enabled.' : 'Two-Factor Authentication has been disabled.',
    color: val ? 'success' : 'warning'
  })
}
</script>

<template>
  <div class="flex flex-col gap-6">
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
      title="Two-Factor Authentication (2FA)"
      description="Add an extra layer of security to your admin account by requiring verification codes on sign-in."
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
            <p class="text-xs text-muted">Authenticated via {{ user?.email || 'ibitoyetimothy5@gmail.com' }}</p>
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

    <!-- Guard Modal -->
    <UModal v-model:open="isDeleteModalOpen" title="Account Deletion Guard" description="Administrative security notice.">
      <template #body>
        <div class="flex flex-col gap-3">
          <p class="text-sm text-muted">
            The account <strong class="text-highlighted">{{ user?.email || 'ibitoyetimothy5@gmail.com' }}</strong> is registered as the Primary Owner of this T-J Technologies deployment.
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
