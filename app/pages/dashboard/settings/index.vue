<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'

const config = useRuntimeConfig()
const toast = useToast()
const { user, setUser, getStoredToken, fetchUser } = useUserSession()

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().optional(),
  bio: z.string().max(500, 'Bio cannot exceed 500 characters').optional()
})

type ProfileSchema = z.output<typeof profileSchema>

// 2. Populate Reactive Form State
const profile = reactive<Partial<ProfileSchema>>({
  name: user.value?.name || '',
  email: user.value?.email || '',
  phone: user.value?.phone || '',
  bio: user.value?.bio || ''
})

// Sync user state into form state once loaded
watchEffect(() => {
  if (user.value) {
    if (!profile.name) profile.name = user.value.name || ''
    if (!profile.email) profile.email = user.value.email || ''
    if (!profile.phone && user.value.phone) profile.phone = user.value.phone || ''
    if (!profile.bio && user.value.bio) profile.bio = user.value.bio || ''
  }
})

// Hydrate fresh profile on mount
onMounted(async () => {
  await fetchUser()
  if (user.value) {
    profile.name = user.value.name || ''
    profile.email = user.value.email || ''
    profile.phone = user.value.phone || ''
    profile.bio = user.value.bio || ''
  }
})

const isSubmitting = ref(false)

// 3. Submit Updates to Backend
async function onSubmit(event: FormSubmitEvent<ProfileSchema>) {
  isSubmitting.value = true
  const token = getStoredToken()

  try {
    const res: any = await $fetch(`${config.public.apiBaseUrl}/v1/user/profile`, {
      method: 'PUT',
      headers: { 
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      credentials: 'include',
      body: event.data
    })

    if (res.user) {
      setUser({ ...user.value, ...res.user })
    }

    toast.add({ title: 'Success', description: res.message || 'Profile updated successfully.', color: 'success' })
  } catch (err: any) {
    toast.add({ 
      title: 'Update Failed', 
      description: err.response?._data?.message || err.message || 'Could not save profile changes.', 
      color: 'error' 
    })
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <UForm
    :schema="profileSchema"
    :state="profile"
    class="space-y-6"
    @submit="onSubmit"
  >
    <UCard>
      <template #header>
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Profile Information</h2>
            <p class="text-sm text-gray-500">Update your account's profile information and email address.</p>
          </div>
          <UBadge v-if="user?.roles?.[0]?.name" color="primary" variant="subtle" class="capitalize">
            {{ user.roles[0].name }}
          </UBadge>
        </div>
      </template>

      <div class="space-y-4">
        <UFormField label="Name" name="name" required>
          <UInput v-model="profile.name" class="w-full" placeholder="Your full name" icon="i-lucide-user" />
        </UFormField>

        <UFormField label="Email" name="email" required>
          <UInput v-model="profile.email" type="email" class="w-full" placeholder="you@example.com" icon="i-lucide-mail" />
        </UFormField>

        <UFormField label="Phone Number" name="phone">
          <UInput v-model="profile.phone" class="w-full" placeholder="+1 (555) 000-0000" icon="i-lucide-phone" />
        </UFormField>

        <UFormField label="Bio" name="bio">
          <UTextarea v-model="profile.bio" class="w-full" placeholder="A brief description of yourself" :rows="3" />
        </UFormField>
      </div>

      <template #footer>
        <div class="flex justify-end">
          <UButton
            type="submit"
            color="primary"
            :loading="isSubmitting"
            label="Save Profile Changes"
            icon="i-lucide-check"
          />
        </div>
      </template>
    </UCard>
  </UForm>
</template>