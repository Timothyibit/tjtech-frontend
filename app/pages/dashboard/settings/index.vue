<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'

const config = useRuntimeConfig()
const toast = useToast()

// 1. Fetch Real User Data from Backend
const { data: user, pending, refresh } = await useAsyncData('auth-user-profile', () =>
  $fetch(`${config.public.apiBaseUrl}/v1/user`, {
    headers: { Authorization: `Bearer ${useCookie('auth_token').value}` }
  })
)

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().optional(),
  bio: z.string().max(500, 'Bio cannot exceed 500 characters').optional()
})

type ProfileSchema = z.output<typeof profileSchema>

// 2. Populate Reactive Form State
const profile = reactive<Partial<ProfileSchema>>({
  name: '',
  email: '',
  phone: '',
  bio: ''
})

// Sync backend data into form state once loaded
watchEffect(() => {
  if (user.value) {
    profile.name = (user.value as any).name || ''
    profile.email = (user.value as any).email || ''
    profile.phone = (user.value as any).phone || ''
    profile.bio = (user.value as any).bio || ''
  }
})

const isSubmitting = ref(false)

// 3. Submit Updates to Backend
async function onSubmit(event: FormSubmitEvent<ProfileSchema>) {
  isSubmitting.value = true
  try {
    const res: any = await $fetch(`${config.public.apiBaseUrl}/v1/user/profile`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${useCookie('auth_token').value}` },
      body: event.data
    })

    toast.add({ title: 'Success', description: res.message || 'Profile updated successfully.', color: 'success' })
    refresh() // Reload fresh data
  } catch (err: any) {
    toast.add({ 
      title: 'Update Failed', 
      description: err.response?._data?.message || 'Could not save profile changes.', 
      color: 'error' 
    })
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div v-if="pending" class="space-y-4">
    <USkeleton class="h-20 w-full rounded-xl" />
    <USkeleton class="h-64 w-full rounded-xl" />
  </div>

  <UForm v-else id="settings-form" :schema="profileSchema" :state="profile" @submit="onSubmit" class="space-y-6">
    <UPageCard
      title="Profile Information"
      description="Update your account's profile information and email address."
      variant="naked"
      orientation="horizontal"
      class="mb-4"
    >
      <UButton form="settings-form" label="Save changes" color="primary" type="submit" :loading="isSubmitting" class="w-fit lg:ms-auto" />
    </UPageCard>

    <UPageCard variant="subtle" class="space-y-6">
      <UFormField name="name" label="Full Name" description="Will appear on your checkout invoices." required class="flex max-sm:flex-col justify-between items-start gap-4">
        <UInput v-model="profile.name" placeholder="John Doe" autocomplete="name" class="w-full sm:w-72" />
      </UFormField>
      
      <USeparator />
      
      <UFormField name="email" label="Email Address" description="Used to sign in and receive order receipts." required class="flex max-sm:flex-col justify-between items-start gap-4">
        <UInput v-model="profile.email" type="email" placeholder="john@example.com" autocomplete="email" class="w-full sm:w-72" />
      </UFormField>

      <USeparator />

      <UFormField name="phone" label="Phone Number" description="Optional contact number for urgent support." class="flex max-sm:flex-col justify-between items-start gap-4">
        <UInput v-model="profile.phone" type="tel" placeholder="+234 800 000 0000" class="w-full sm:w-72" />
      </UFormField>

      <USeparator />

      <UFormField name="bio" label="Bio / Company" description="Brief information about your engineering profile or business." class="flex max-sm:flex-col justify-between items-start gap-4">
        <UTextarea v-model="profile.bio" :rows="3" placeholder="Full-Stack Developer based in Nigeria..." class="w-full sm:w-72" />
      </UFormField>
    </UPageCard>
  </UForm>
</template>