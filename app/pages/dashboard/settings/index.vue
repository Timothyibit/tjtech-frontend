<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import { onMounted, ref, reactive, watch } from 'vue'
import { resolveAvatarUrl } from '../../../utils/resolveAvatarUrl'

const config = useRuntimeConfig()
const route = useRoute()
const router = useRouter()
const toast = useToast()
const { user, setUser, fetchUser, getStoredToken } = useUserSession()

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().optional(),
  bio: z.string().max(500, 'Bio cannot exceed 500 characters').optional()
})

type ProfileSchema = z.output<typeof profileSchema>

const profile = reactive<Partial<ProfileSchema>>({
  name: user.value?.name || '',
  email: user.value?.email || '',
  phone: user.value?.phone || '',
  bio: user.value?.bio || ''
})

const isUploadingAvatar = ref(false)
const fileInputRef = ref<HTMLInputElement | null>(null)

const isEmailModalOpen = ref(false)
const isRequestingEmailChange = ref(false)
const isConfirmingEmailChange = ref(false)
const emailChangeForm = reactive({
  new_email: '',
  current_password: ''
})

watch(() => user.value, (u) => {
  if (u) {
    profile.name = u.name || ''
    profile.email = u.email || ''
    profile.phone = u.phone || ''
    profile.bio = u.bio || ''
  }
}, { immediate: true })

onMounted(async () => {
  const emailVerifyToken = typeof route.query.email_verify === 'string' ? route.query.email_verify.trim() : ''
  if (!emailVerifyToken) return

  isConfirmingEmailChange.value = true
  const token = getStoredToken()
  try {
    const res = await $fetch<{ message?: string, user?: Record<string, unknown> }>(`${config.public.apiBaseUrl}/v1/user/email/change-confirm`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      credentials: 'include',
      body: { token: emailVerifyToken }
    })

    if (res?.user) {
      setUser({ ...(user.value || {}), ...res.user })
    } else {
      await fetchUser(true)
    }

    toast.add({
      title: 'Login ID Email Updated',
      description: res?.message || 'Your Login ID email has been verified and updated.',
      color: 'success'
    })
  } catch (err: unknown) {
    const errObj = err as { response?: { _data?: { message?: string } }, data?: { message?: string }, message?: string }
    toast.add({
      title: 'Email Verification Failed',
      description: errObj?.response?._data?.message || errObj?.data?.message || errObj?.message || 'Verification link is invalid or expired.',
      color: 'error'
    })
  } finally {
    isConfirmingEmailChange.value = false
    const nextQuery = { ...route.query }
    delete nextQuery.email_verify
    await router.replace({ query: nextQuery })
  }
})

const triggerAvatarUpload = () => {
  fileInputRef.value?.click()
}

const handleAvatarFileSelected = async (e: Event) => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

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

    interface AvatarUploadResponse {
      avatar?: string | null
      avatar_url?: string | null
      url?: string | null
      path?: string | null
      user?: Record<string, unknown> & { avatar?: string | null, avatar_url?: string | null }
      data?: { avatar?: string | null, url?: string | null }
    }

    const res = await $fetch<AvatarUploadResponse>(`${config.public.apiBaseUrl}/v1/user/avatar`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      credentials: 'include',
      body: formData
    })

    const rawNewAvatar
      = res?.avatar
        || res?.avatar_url
        || res?.url
        || res?.path
        || res?.user?.avatar
        || res?.user?.avatar_url
        || res?.data?.avatar
        || res?.data?.url

    const currentUser = user.value || {}
    const cacheBustedAvatar = rawNewAvatar
      ? (resolveAvatarUrl(rawNewAvatar, config.public.apiBaseUrl, Date.now()) || rawNewAvatar)
      : (typeof currentUser.avatar === 'string' ? currentUser.avatar : null)

    if (res?.user) {
      setUser({ ...currentUser, ...res.user, avatar: cacheBustedAvatar })
    } else {
      setUser({ ...currentUser, avatar: cacheBustedAvatar })
    }

    toast.add({ title: 'Avatar Updated', description: 'Your profile photo has been updated.', color: 'success' })
  } catch (err: unknown) {
    const errObj = err as { response?: { _data?: { message?: string } }, data?: { message?: string }, message?: string }
    toast.add({
      title: 'Upload Failed',
      description: errObj?.response?._data?.message || errObj?.data?.message || errObj?.message || 'Could not upload avatar.',
      color: 'error'
    })
  } finally {
    isUploadingAvatar.value = false
    if (target) target.value = ''
  }
}

const removeAvatar = async () => {
  const token = getStoredToken()
  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/user/profile`, {
      method: 'PUT',
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      credentials: 'include',
      body: {
        name: profile.name,
        email: user.value?.email || profile.email,
        phone: profile.phone,
        bio: profile.bio,
        avatar: null
      }
    })
    setUser({ ...user.value, avatar: null })
    toast.add({ title: 'Photo Removed', description: 'Using avatar initials.', color: 'neutral' })
  } catch (err: unknown) {
    const errObj = err as { response?: { _data?: { message?: string } }, data?: { message?: string } }
    toast.add({
      title: 'Update Failed',
      description: errObj?.response?._data?.message || errObj?.data?.message || 'Could not remove profile photo.',
      color: 'error'
    })
  }
}

function openEmailChangeModal() {
  emailChangeForm.new_email = ''
  emailChangeForm.current_password = ''
  isEmailModalOpen.value = true
}

async function submitEmailChangeRequest() {
  const newEmail = emailChangeForm.new_email.trim()
  if (!newEmail) {
    toast.add({ title: 'Email Required', description: 'Enter the new email address you want to use.', color: 'warning' })
    return
  }

  isRequestingEmailChange.value = true
  const token = getStoredToken()
  try {
    const res = await $fetch<{ message?: string }>(`${config.public.apiBaseUrl}/v1/user/email/change-request`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      credentials: 'include',
      body: {
        new_email: newEmail,
        ...(emailChangeForm.current_password ? { current_password: emailChangeForm.current_password } : {})
      }
    })

    isEmailModalOpen.value = false
    emailChangeForm.new_email = ''
    emailChangeForm.current_password = ''
    toast.add({
      title: 'Verification Email Sent',
      description: res?.message || `Open the verification link sent to ${newEmail} within 30 minutes to finalize your Login ID change.`,
      color: 'success'
    })
  } catch (err: unknown) {
    const errObj = err as { response?: { _data?: { message?: string } }, data?: { message?: string }, message?: string }
    toast.add({
      title: 'Email Change Failed',
      description: errObj?.response?._data?.message || errObj?.data?.message || errObj?.message || 'Could not request email change.',
      color: 'error'
    })
  } finally {
    isRequestingEmailChange.value = false
  }
}

const isSubmitting = ref(false)

async function onSubmit(event: FormSubmitEvent<ProfileSchema>) {
  isSubmitting.value = true
  const token = getStoredToken()
  const lockedEmail = user.value?.email || event.data.email

  try {
    const payload = {
      ...event.data,
      email: lockedEmail
    }

    const res = await $fetch<{ message?: string, user?: Record<string, unknown> & { avatar?: string | null } }>(`${config.public.apiBaseUrl}/v1/user/profile`, {
      method: 'PUT',
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      credentials: 'include',
      body: payload
    })

    const existingAvatar = user.value?.avatar ?? null
    if (res?.user) {
      setUser({
        ...user.value,
        ...res.user,
        avatar: res.user.avatar === undefined ? existingAvatar : res.user.avatar
      })
    } else {
      setUser({ ...user.value, ...payload })
    }

    toast.add({ title: 'Success', description: res?.message || 'Profile updated successfully.', color: 'success' })
  } catch (err: unknown) {
    const errObj = err as { response?: { _data?: { message?: string } }, data?: { message?: string }, message?: string }
    toast.add({
      title: 'Update Failed',
      description: errObj?.response?._data?.message || errObj?.data?.message || errObj?.message || 'Could not save profile changes.',
      color: 'error'
    })
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="space-y-6">
    <UAlert
      v-if="isConfirmingEmailChange"
      color="info"
      variant="subtle"
      icon="i-lucide-loader-2"
      title="Verifying new Login ID email..."
    />

    <UCard>
      <template #header>
        <div>
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white">
            Profile Picture
          </h2>
          <p class="text-sm text-gray-500">
            Your avatar appears across your profile, navigation bar, and support threads.
          </p>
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
            >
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
              <h2 class="text-lg font-semibold text-gray-900 dark:text-white">
                Personal Information
              </h2>
              <p class="text-sm text-gray-500">
                Update your display name, contact phone, and bio.
              </p>
            </div>
            <UBadge
              v-if="user?.roles?.[0]?.name"
              color="primary"
              variant="subtle"
              class="capitalize"
            >
              {{ user.roles[0].name }}
            </UBadge>
          </div>
        </template>

        <div class="space-y-4">
          <UFormField
            label="Name"
            name="name"
            required
          >
            <UInput
              v-model="profile.name"
              class="w-full"
              placeholder="Your full name"
              icon="i-lucide-user"
            />
          </UFormField>

          <UFormField name="email">
            <template #label>
              <div class="flex items-center gap-2">
                <span>Email</span>
                <UBadge
                  color="neutral"
                  variant="subtle"
                  size="xs"
                >
                  Login ID
                </UBadge>
              </div>
            </template>

            <div class="flex gap-2 w-full">
              <UInput
                v-model="profile.email"
                type="email"
                class="flex-1"
                placeholder="you@example.com"
                icon="i-lucide-lock"
                disabled
              />
              <UButton
                type="button"
                color="neutral"
                variant="outline"
                icon="i-lucide-mail"
                label="Change Email"
                @click="openEmailChangeModal"
              />
            </div>

            <template #help>
              <span class="text-xs text-gray-500 dark:text-gray-400">
                Your email is your primary Login ID for password and Google/GitHub sign-in. Changing it sends a verification link to your new address before switching.
              </span>
            </template>
          </UFormField>

          <UFormField
            label="Phone Number"
            name="phone"
          >
            <UInput
              v-model="profile.phone"
              class="w-full"
              placeholder="+1 (555) 000-0000"
              icon="i-lucide-phone"
            />
          </UFormField>

          <UFormField
            label="Bio"
            name="bio"
          >
            <UTextarea
              v-model="profile.bio"
              class="w-full"
              placeholder="A brief description of yourself"
              :rows="3"
            />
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

    <UModal
      v-model:open="isEmailModalOpen"
      title="Change Login ID Email"
      description="We will send a confirmation link to your new email address. Your current Login ID stays active until verified."
    >
      <template #body>
        <form
          id="email-change-form"
          class="space-y-4"
          @submit.prevent="submitEmailChangeRequest"
        >
          <UFormField
            label="New Email Address"
            required
          >
            <UInput
              v-model="emailChangeForm.new_email"
              type="email"
              placeholder="new-email@example.com"
              class="w-full"
              required
            />
          </UFormField>

          <UFormField
            label="Current Password"
            description="Required for password accounts; leave blank if you only use Google or GitHub sign-in."
          >
            <UInput
              v-model="emailChangeForm.current_password"
              type="password"
              placeholder="••••••••"
              class="w-full"
            />
          </UFormField>
        </form>
      </template>

      <template #footer>
        <div class="flex justify-end gap-2 w-full">
          <UButton
            label="Cancel"
            color="neutral"
            variant="subtle"
            @click="isEmailModalOpen = false"
          />
          <UButton
            type="submit"
            form="email-change-form"
            color="primary"
            label="Send Verification Link"
            :loading="isRequestingEmailChange"
          />
        </div>
      </template>
    </UModal>
  </div>
</template>
