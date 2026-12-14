<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import { resolveAvatarUrl } from '../../../utils/resolveAvatarUrl'

const { user, setUser, getStoredToken } = useUserSession()
const config = useRuntimeConfig()
const toast = useToast()

const fileRef = ref<HTMLInputElement>()
const isUploadingAvatar = ref(false)

const profileSchema = z.object({
  name: z.string().min(2, 'Too short'),
  email: z.string().email('Invalid email'),
  username: z.string().min(2, 'Too short'),
  avatar: z.string().nullable().optional(),
  bio: z.string().nullable().optional()
})

type ProfileSchema = z.output<typeof profileSchema>

const profile = reactive<Partial<ProfileSchema>>({
  name: user.value?.name || '',
  email: user.value?.email || '',
  username: user.value?.username || (user.value?.email ? user.value.email.split('@')[0] : ''),
  avatar: user.value?.avatar || '',
  bio: user.value?.bio || ''
})

watch(() => user.value, (u) => {
  if (u) {
    profile.name = u.name || ''
    profile.email = u.email || ''
    profile.username = u.username || (u.email ? u.email.split('@')[0] : '')
    profile.avatar = u.avatar || ''
    profile.bio = u.bio || ''
  }
}, { immediate: true })

const isSaving = ref(false)

async function onSubmit(event: FormSubmitEvent<ProfileSchema>) {
  isSaving.value = true
  const token = getStoredToken()
  const payload = {
    ...event.data,
    email: user.value?.email || event.data.email
  }
  try {
    const res = await $fetch<{ user?: Record<string, unknown> }>(`${config.public.apiBaseUrl}/v1/user/profile`, {
      method: 'PUT',
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      credentials: 'include',
      body: payload
    })

    if (res?.user) {
      setUser({ ...(user.value || {}), ...res.user })
    } else {
      setUser({ ...(user.value || {}), ...payload })
    }

    toast.add({
      title: 'Profile Updated',
      description: 'Your administrative profile settings have been saved.',
      icon: 'i-lucide-check',
      color: 'success'
    })
  } catch (err: unknown) {
    const errObj = err as { response?: { _data?: { message?: string } }, data?: { message?: string }, message?: string }
    toast.add({
      title: 'Update Failed',
      description: errObj?.response?._data?.message || errObj?.data?.message || errObj?.message || 'Could not save profile settings to the backend.',
      color: 'error'
    })
  } finally {
    isSaving.value = false
  }
}

async function onFileChange(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  isUploadingAvatar.value = true
  const token = getStoredToken()
  try {
    const formData = new FormData()
    formData.append('avatar', file)
    interface AdminAvatarUploadResponse {
      avatar?: string | null
      avatar_url?: string | null
      url?: string | null
      path?: string | null
      user?: { avatar?: string | null, avatar_url?: string | null }
      data?: { avatar?: string | null, url?: string | null }
    }
    const res = await $fetch<AdminAvatarUploadResponse>(`${config.public.apiBaseUrl}/v1/user/avatar`, {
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
    const nextAvatar = rawNewAvatar
      ? (resolveAvatarUrl(rawNewAvatar, config.public.apiBaseUrl, Date.now()) || rawNewAvatar)
      : (typeof currentUser.avatar === 'string' ? currentUser.avatar : null)

    if (nextAvatar) {
      profile.avatar = nextAvatar
      setUser({ ...currentUser, avatar: nextAvatar })
      toast.add({ title: 'Avatar Updated', description: 'Your profile photo has been uploaded.', color: 'success' })
    }
  } catch (err: unknown) {
    const errObj = err as { response?: { _data?: { message?: string } }, data?: { message?: string }, message?: string }
    toast.add({
      title: 'Upload Failed',
      description: errObj?.response?._data?.message || errObj?.data?.message || errObj?.message || 'Could not upload avatar.',
      color: 'error'
    })
  } finally {
    isUploadingAvatar.value = false
    input.value = ''
  }
}

function onFileClick() {
  fileRef.value?.click()
}
</script>

<template>
  <UForm
    id="settings"
    :schema="profileSchema"
    :state="profile"
    @submit="onSubmit"
  >
    <UPageCard
      title="Profile"
      description="These informations will be displayed publicly."
      variant="naked"
      orientation="horizontal"
      class="mb-4"
    >
      <UButton
        form="settings"
        label="Save changes"
        color="neutral"
        type="submit"
        :loading="isSaving"
        class="w-fit lg:ms-auto"
      />
    </UPageCard>

    <UPageCard variant="subtle">
      <UFormField
        name="name"
        label="Name"
        description="Will appear on receipts, invoices, and other communication."
        required
        class="flex max-sm:flex-col justify-between items-start gap-4"
      >
        <UInput
          v-model="profile.name"
          autocomplete="off"
        />
      </UFormField>
      <USeparator />
      <UFormField
        name="email"
        label="Email"
        description="Managed via verified Login ID settings to protect admin access."
        required
        class="flex max-sm:flex-col justify-between items-start gap-4"
      >
        <UInput
          v-model="profile.email"
          type="email"
          autocomplete="off"
          disabled
        />
      </UFormField>
      <USeparator />
      <UFormField
        name="username"
        label="Username"
        description="Your unique username for logging in and your profile URL."
        required
        class="flex max-sm:flex-col justify-between items-start gap-4"
      >
        <UInput
          v-model="profile.username"
          type="username"
          autocomplete="off"
        />
      </UFormField>
      <USeparator />
      <UFormField
        name="avatar"
        label="Avatar"
        description="JPG, GIF or PNG. 1MB Max."
        class="flex max-sm:flex-col justify-between sm:items-center gap-4"
      >
        <div class="flex flex-wrap items-center gap-3">
          <UserAvatar
            :src="profile.avatar"
            :name="profile.name"
            size="lg"
          />
          <UButton
            label="Choose"
            color="neutral"
            :loading="isUploadingAvatar"
            @click="onFileClick"
          />
          <input
            ref="fileRef"
            type="file"
            class="hidden"
            accept=".jpg, .jpeg, .png, .gif"
            @change="onFileChange"
          >
        </div>
      </UFormField>
      <USeparator />
      <UFormField
        name="bio"
        label="Bio"
        description="Brief description for your profile. URLs are hyperlinked."
        class="flex max-sm:flex-col justify-between items-start gap-4"
        :ui="{ container: 'w-full' }"
      >
        <UTextarea
          v-model="profile.bio"
          :rows="5"
          autoresize
          class="w-full"
        />
      </UFormField>
    </UPageCard>
  </UForm>
</template>
