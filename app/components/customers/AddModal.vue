<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'

const emit = defineEmits<{
  (e: 'created'): void
}>()

const config = useRuntimeConfig()
const toast = useToast()

const schema = z.object({
  name: z.string().min(2, 'Too short'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters')
})
const open = ref(false)
const isSubmitting = ref(false)

type Schema = z.output<typeof schema>

const state = reactive<Partial<Schema>>({
  name: '',
  email: '',
  password: ''
})

async function onSubmit(event: FormSubmitEvent<Schema>) {
  isSubmitting.value = true
  try {
    await $fetch(`${config.public.apiBaseUrl}/register`, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: {
        name: event.data.name,
        email: event.data.email,
        password: event.data.password,
        password_confirmation: event.data.password
      }
    })
    toast.add({ title: 'Success', description: `New customer ${event.data.name} added`, color: 'success' })
    state.name = ''
    state.email = ''
    state.password = ''
    open.value = false
    emit('created')
  } catch (error: any) {
    const validationMsg = error?.data?.errors ? Object.values(error.data.errors).flat().join(' ') : null
    toast.add({
      title: 'Failed to Create Customer',
      description: validationMsg || error?.response?._data?.message || error?.data?.message || 'Could not create customer on the backend.',
      color: 'error'
    })
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <UModal v-model:open="open" title="New customer" description="Register a new customer account in the database">
    <UButton label="New customer" icon="i-lucide-plus" />

    <template #body>
      <UForm
        :schema="schema"
        :state="state"
        class="space-y-4"
        @submit="onSubmit"
      >
        <UFormField label="Name" placeholder="John Doe" name="name" required>
          <UInput v-model="state.name" class="w-full" />
        </UFormField>
        <UFormField label="Email" placeholder="john.doe@example.com" name="email" required>
          <UInput v-model="state.email" type="email" class="w-full" />
        </UFormField>
        <UFormField label="Temporary Password" name="password" required>
          <UInput v-model="state.password" type="password" placeholder="At least 8 characters" class="w-full" />
        </UFormField>
        <div class="flex justify-end gap-2">
          <UButton
            label="Cancel"
            color="neutral"
            variant="subtle"
            @click="open = false"
          />
          <UButton
            label="Create"
            color="primary"
            variant="solid"
            type="submit"
            :loading="isSubmitting"
          />
        </div>
      </UForm>
    </template>
  </UModal>
</template>
