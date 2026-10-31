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

const isUploadingAvatar = ref(false)
const fileInputRef = ref<HTMLInputElement | null>(null)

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

// Avatar upload handler
const triggerAvatarUpload = () => {
  fileInputRef.value?.click()
}

const handleAvatarFileSelected = async (e: Event) => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  // Validate type and size (max 5MB)
  if (!file.type.startsWith('image/')) {
    toast.add({ title: 'Invalid File', description: 'Please select an image file (PNG, JPG, WebP).', color: 'error' })
    return
  }
  if (file.size > 5 * 1024 * 1024) {
    toast.add({ title: 'File Too Large', description: 'Image size must be under 5MB.', color: 'error' })
    return
  }

  isUploadingAvatar.value = true
  const token = getStoredToken()

  try {
    const formData = new FormData()
    formData.append('avatar', file)

    const res: any = await $fetch(`${config.public.apiBaseUrl}/v1/user/avatar`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      credentials: 'include',
      body: formData
    })

    if (res.avatar || res.user?.avatar) {
      const newAvatar = res.avatar || res.user.avatar
      setUser({ ...user.value, avatar: newAvatar })
      toast.add({ title: 'Avatar Updated', description: 'Your profile photo has been updated.', color: 'success' })
    }
  } catch (err: any) {
    toast.add({
      title: 'Upload Failed',
      description: err.response?._data?.message || err.message || 'Could not upload avatar.',
      color: 'error'
    })
  } finally {
    isUploadingAvatar.value = false
    if (target) target.value = ''
  }
}

// Remove avatar back to fancy initials
const removeAvatar = async () => {
  const token = getStoredToken()
  try {
    const res: any = await $fetch(`${config.public.apiBaseUrl}/v1/user/profile`, {
      method: 'PUT',
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      credentials: 'include',
      body: {
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
        bio: profile.bio,
        avatar: null
      }
    })
    setUser({ ...user.value, avatar: null })
    toast.add({ title: 'Photo Removed', description: 'Using fancy avatar initials.', color: 'neutral' })
  } catch (e) {
    setUser({ ...user.value, avatar: null })
  }
}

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
  <div class="space-y-6">
    <!-- User Profile Photo Section -->
    <UCard>
      <template #header>
        <div>
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Profile Picture</h2>
          <p class="text-sm text-gray-500">Your avatar from Google, GitHub, or an uploaded custom image.</p>
        </div>
      </template>

      <div class="flex flex-col sm:flex-row items-center gap-6 py-2">
        <UserAvatar
          :src="user?.avatar"
          :name="user?.name || user?.username"
          size="2xl"
          class="shrink-0"
        />

        <div class="space-y-2 text-center sm:text-left">
          <div class="flex flex-wrap items-center justify-center sm:justify-start gap-3">
            <input
              ref="fileInputRef"
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              class="hidden"
              @change="handleAvatarFileSelected"
            />
            <UButton
              color="primary"
              variant="outline"
              icon="i-lucide-camera"
              :loading="isUploadingAvatar"
              label="Upload New Photo"
              @click="triggerAvatarUpload"
            />
            <UButton
              v-if="user?.avatar"
              color="neutral"
              variant="ghost"
              icon="i-lucide-trash"
              label="Remove Photo"
              @click="removeAvatar"
            />
          </div>
          <p class="text-xs text-gray-500">
            JPG, PNG, WebP or GIF up to 5MB. If removed, your initial badge will be shown automatically.
          </p>
        </div>
      </div>
    </UCard>

    <!-- Profile Information Form -->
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
              <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Personal Information</h2>
              <p class="text-sm text-gray-500">Update your account name, email address, and bio.</p>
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
              label="Save Changes"
              icon="i-lucide-check"
            />
          </div>
        </template>
      </UCard>
    </UForm>
  </div>
</template>