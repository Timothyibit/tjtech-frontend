<script setup lang="ts">
import * as z from 'zod'
import type { FormError, FormSubmitEvent } from '@nuxt/ui'
import { reactive, ref } from 'vue'

const config = useRuntimeConfig()
const toast = useToast()
const { getStoredToken, clearSession } = useUserSession()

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
      description: errObj?.response?._data?.message || 'Please contact our support team if you would like to close your account.',
      color: 'error'
    })
  } finally {
    isDeleting.value = false
  }
}
</script>

<template>
  <div class="space-y-6">
    <TwoFactorSetupCard />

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
