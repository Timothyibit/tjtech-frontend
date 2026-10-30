<script setup lang="ts">
import * as z from 'zod'
import type { FormError, FormSubmitEvent } from '@nuxt/ui'

const config = useRuntimeConfig()
const toast = useToast()
const router = useRouter()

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
    errors.push({ path: 'new', message: 'The new password must be different from the current one.' })
  }
  return errors
}

const isSubmitting = ref(false)

const { getStoredToken, clearSession } = useUserSession()

async function onSubmit(event: FormSubmitEvent<PasswordSchema>) {
  isSubmitting.value = true
  const token = getStoredToken()
  try {
    const res: any = await $fetch(`${config.public.apiBaseUrl}/v1/user/password`, {
      method: 'PUT',
      headers: { 
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      credentials: 'include',
      body: {
        current_password: event.data.current,
        new_password: event.data.new
      }
    })

    toast.add({ title: 'Security Updated', description: res.message || 'Password changed successfully.', color: 'success' })
    password.current = ''
    password.new = ''
  } catch (err: any) {
    toast.add({ 
      title: 'Update Failed', 
      description: err.response?._data?.message || 'Check your current password and try again.', 
      color: 'error' 
    })
  } finally {
    isSubmitting.value = false
  }
}

// Logout & Account Delete Handlers
async function handleDeleteAccount() {
  if (!confirm("Are you absolutely sure you want to delete your account? This will revoke access to all paid downloads permanently.")) return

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
    await clearSession()
  } catch (e) {
    toast.add({ title: 'Error', description: 'Could not delete account at this time.', color: 'error' })
  }
}
</script>

<template>
  <div class="space-y-6">
    
    <!-- Password Update Card -->
    <UCard :ui="{ ring: 'ring-1 ring-gray-200 dark:ring-gray-800', shadow: 'shadow-sm' }">
      <template #header>
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white">Change Password</h3>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Ensure your account uses a long, random password to stay secure.</p>
      </template>

      <UForm 
        :schema="passwordSchema" 
        :state="password" 
        :validate="validate" 
        @submit="onSubmit"
        class="flex flex-col gap-6 max-w-sm"
      >
        <UFormField name="current" label="Current Password" required>
          <UInput
            v-model="password.current"
            type="password"
            placeholder="••••••••"
            class="w-full"
          />
        </UFormField>

        <UFormField name="new" label="New Password" required>
          <UInput
            v-model="password.new"
            type="password"
            placeholder="••••••••"
            class="w-full"
          />
        </UFormField>

        <UButton label="Update Password" type="submit" color="primary" :loading="isSubmitting" class="w-fit" />
      </UForm>
    </UCard>

    <!-- Danger Zone Card -->
    <UCard :ui="{ ring: 'ring-1 ring-red-200 dark:ring-red-900', shadow: 'shadow-sm' }" class="bg-red-50/30 dark:bg-red-900/10">
      <template #header>
        <h3 class="text-lg font-semibold text-red-600 dark:text-red-400">Danger Zone</h3>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Once you delete your account, there is no going back. Please be certain.</p>
      </template>

      <UButton label="Delete account" color="error" variant="solid" @click="handleDeleteAccount" />
    </UCard>

  </div>
</template>