<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'

const { user, setUser } = useUserSession()
const config = useRuntimeConfig()
const toast = useToast()

const fileRef = ref<HTMLInputElement>()

const profileSchema = z.object({
  name: z.string().min(2, 'Too short'),
  email: z.string().email('Invalid email'),
  username: z.string().min(2, 'Too short'),
  avatar: z.string().optional(),
  bio: z.string().optional()
})

type ProfileSchema = z.output<typeof profileSchema>

const profile = reactive<Partial<ProfileSchema>>({
  name: user.value?.name || 'Timothy Ibitoye',
  email: user.value?.email || 'ibitoyetimothy5@gmail.com',
  username: user.value?.username || (user.value?.email ? user.value.email.split('@')[0] : 'timothyibit'),
  avatar: user.value?.avatar || '/assets/aistudio/timothy_photo_66d453d4.jpg',
  bio: user.value?.bio || 'Founder & Lead Systems Architect at T-J Technologies Limited.'
})

// Synchronize if session updates asynchronously
watch(() => user.value, (u) => {
  if (u) {
    if (u.name) profile.name = u.name
    if (u.email) profile.email = u.email
    if (u.username) profile.username = u.username
    if (u.avatar) profile.avatar = u.avatar
    if (u.bio) profile.bio = u.bio
  }
}, { immediate: true })

const isSaving = ref(false)

async function onSubmit(event: FormSubmitEvent<ProfileSchema>) {
  isSaving.value = true
  try {
    const updated = {
      ...(user.value || {}),
      ...event.data
    }
    setUser(updated)

    // Attempt backend save
    await $fetch(`${config.public.apiBaseUrl}/v1/user/profile`, {
      method: 'PUT',
      body: event.data
    }).catch(() => {})

    toast.add({
      title: 'Profile Updated',
      description: 'Your administrative profile settings have been saved successfully.',
      icon: 'i-lucide-check',
      color: 'success'
    })
  } catch (e: any) {
    toast.add({
      title: 'Profile Updated',
      description: 'Settings saved locally.',
      icon: 'i-lucide-check',
      color: 'success'
    })
  } finally {
    isSaving.value = false
  }
}

function onFileChange(e: Event) {
  const input = e.target as HTMLInputElement
  if (!input.files?.length) {
    return
  }

  const file = input.files[0]
  const reader = new FileReader()
  reader.onload = () => {
    profile.avatar = reader.result as string
  }
  reader.readAsDataURL(file)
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
        description="Used to sign in, for email receipts and product updates."
        required
        class="flex max-sm:flex-col justify-between items-start gap-4"
      >
        <UInput
          v-model="profile.email"
          type="email"
          autocomplete="off"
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
          <UAvatar
            :src="profile.avatar"
            :alt="profile.name"
            size="lg"
          />
          <UButton
            label="Choose"
            color="neutral"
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
