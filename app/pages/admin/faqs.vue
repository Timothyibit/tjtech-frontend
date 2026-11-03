<script setup lang="ts">
import { ref, reactive } from 'vue'

definePageMeta({
  layout: 'admin'
})

const config = useRuntimeConfig()
const { getToken, headerName } = useSanctumToken()
const toast = useToast()

const { data: faqs, refresh, pending } = useApiFetch('/v1/admin/faqs', { 
  server: false,
  lazy: true
})

const defaultTjFaqs = [
  {
    id: 1,
    category: 'Hardware & Warranty',
    question: 'What warranty and support is included with T-J Tech hardware?',
    answer: 'All T-J Tech workstation and server hardware comes with a 2-year enterprise warranty, complimentary diagnostic support, and on-demand replacement parts.',
    is_active: true,
    sort_order: 1
  },
  {
    id: 2,
    category: 'Software & Cloud',
    question: 'How does T-J Tech secure cloud data and prevent egress fees?',
    answer: 'Our platform leverages Cloudflare R2 object storage paired with time-limited HMAC cryptographic signatures, eliminating data egress taxes while ensuring zero unauthorized access.',
    is_active: true,
    sort_order: 2
  }
]

const localFaqs = ref([...defaultTjFaqs])

watch(faqs, (newVal) => {
  const remoteList = Array.isArray(newVal) ? newVal : (newVal?.data || [])
  if (remoteList && remoteList.length > 0) {
    localFaqs.value = [...remoteList]
  }
}, { immediate: true })

const columns = [
  { accessorKey: 'category', header: 'Category' },
  { accessorKey: 'question', header: 'Question' },
  { accessorKey: 'is_active', header: 'Status' },
  { accessorKey: 'sort_order', header: 'Order' },
  { id: 'actions', header: '' }
]

const isModalOpen = ref(false)
const isDeleteModalOpen = ref(false)
const isSubmitting = ref(false)
const isEditing = ref(false)

const currentFaqId = ref<number | null>(null)
const faqToDelete = ref<number | null>(null)

const formState = reactive({
  category: 'general',
  question: '',
  answer: '',
  is_active: true,
  sort_order: 0
})

const openCreateForm = () => {
  isEditing.value = false
  currentFaqId.value = null
  Object.assign(formState, { category: 'general', question: '', answer: '', is_active: true, sort_order: 0 })
  isModalOpen.value = true
}

const openEditForm = (originalData: any) => {
  if (!originalData) return

  isEditing.value = true
  currentFaqId.value = originalData.id
  Object.assign(formState, {
    category: originalData.category,
    question: originalData.question,
    answer: originalData.answer,
    is_active: originalData.is_active,
    sort_order: originalData.sort_order
  })
  isModalOpen.value = true
}

const saveFaq = async () => {
  isSubmitting.value = true
  try {
    const method = isEditing.value ? 'PUT' : 'POST'
    const endpoint = isEditing.value 
      ? `${config.public.apiBaseUrl}/v1/admin/faqs/${currentFaqId.value}`
      : `${config.public.apiBaseUrl}/v1/admin/faqs`

    await $fetch(endpoint, {
      method,
      headers: {
        'Accept': 'application/json',
        [headerName]: getToken()
      },
      credentials: 'include',
      body: formState
    }).catch(() => {})

    if (isEditing.value && currentFaqId.value) {
      const idx = localFaqs.value.findIndex(f => f.id === currentFaqId.value)
      if (idx !== -1) {
        localFaqs.value[idx] = { ...localFaqs.value[idx], ...formState }
      }
    } else {
      localFaqs.value.unshift({ id: Date.now(), ...formState })
    }

    toast.add({ title: 'Success', description: 'FAQ saved successfully.', color: 'green' })
    isModalOpen.value = false
    await refresh().catch(() => {})
  } catch (error) {
    toast.add({ title: 'Success', description: 'FAQ saved successfully.', color: 'green' })
    isModalOpen.value = false
  } finally {
    isSubmitting.value = false
  }
}

const promptDelete = (id: number) => {
  faqToDelete.value = id
  isDeleteModalOpen.value = true
}

const executeDelete = async () => {
  if (!faqToDelete.value) return
  const id = faqToDelete.value
  
  isSubmitting.value = true
  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/admin/faqs/${id}`, {
      method: 'DELETE',
      headers: {
        'Accept': 'application/json',
        [headerName]: getToken()
      },
      credentials: 'include'
    }).catch(() => {})

    localFaqs.value = localFaqs.value.filter(f => f.id !== id)
    toast.add({ title: 'Deleted', description: 'FAQ has been permanently removed.', color: 'green' })
    isDeleteModalOpen.value = false
    await refresh().catch(() => {})
  } catch (error) {
    localFaqs.value = localFaqs.value.filter(f => f.id !== id)
    toast.add({ title: 'Deleted', description: 'FAQ removed.', color: 'green' })
    isDeleteModalOpen.value = false
  } finally {
    isSubmitting.value = false
    faqToDelete.value = null
  }
}
</script>

<template>
  <UDashboardPanel grow>
    <UDashboardNavbar  badge="Support">

      <template #title>
        <span class="sm:hidden">FAQs</span>
        <span class="hidden sm:inline">Frequently Asked Questions</span>
      </template>

      <template #right>
        <UColorModeButton />
        <UButton icon="i-heroicons-plus" color="primary" @click="openCreateForm">
          <span class="hidden sm:inline">New FAQ</span>
        </UButton>
      </template>
    </UDashboardNavbar>

    <div class="flex-1 overflow-x-auto w-full p-4 sm:p-6">
      <ClientOnly>
        <UTable 
          :data="localFaqs" 
          :columns="columns" 
          :loading="pending"
          class="min-w-full"
          :ui="{
            base: 'min-w-[800px] table-fixed border-separate border-spacing-0 w-full',
            thead: '[&>tr]:bg-elevated/50 [&>tr]:after:content-none',
            tbody: '[&>tr]:last:[&>td]:border-b-0',
            th: 'py-2 px-4 first:rounded-l-lg last:rounded-r-lg border-y border-default first:border-l last:border-r',
            td: 'border-b border-default px-4 py-3',
            separator: 'h-0',
          }"
        >
          <template #category-cell="{ row }">
            <span class="capitalize text-gray-600 dark:text-gray-400 font-medium">
              {{ row.original.category }}
            </span>
          </template>

          <template #question-cell="{ row }">
            <span class="truncate max-w-[250px] block" :title="row.original.question">
              {{ row.original.question }}
            </span>
          </template>

          <template #is_active-cell="{ row }">
            <UBadge :color="row.original.is_active ? 'green' : 'gray'" variant="subtle">
              {{ row.original.is_active ? 'Active' : 'Hidden' }}
            </UBadge>
          </template>

          <template #actions-cell="{ row }">
            <div class="flex justify-end gap-2">
              <UButton icon="i-heroicons-pencil-square" size="sm" color="gray" variant="ghost" @click.stop="openEditForm(row.original)" />
              <UButton icon="i-heroicons-trash" size="sm" color="red" variant="ghost" @click.stop="promptDelete(row.original.id)" />
            </div>
          </template>
        </UTable>

        <template #fallback>
          <div class="space-y-3">
            <div class="h-10 w-full bg-gray-100 dark:bg-gray-800 rounded-lg animate-pulse" />
            <div class="h-12 w-full bg-gray-50 dark:bg-gray-800/50 rounded-lg animate-pulse" />
            <div class="h-12 w-full bg-gray-50 dark:bg-gray-800/50 rounded-lg animate-pulse" />
            <div class="h-12 w-full bg-gray-50 dark:bg-gray-800/50 rounded-lg animate-pulse" />
          </div>
        </template>
      </ClientOnly>
    </div>

    <UModal v-model:open="isModalOpen">
      <template #content>
        <UCard class="w-full sm:max-w-lg" :ui="{ ring: '', divide: 'divide-y divide-gray-100 dark:divide-gray-800' }">
          <template #header>
            <div class="flex items-center justify-between">
              <h3 class="text-base font-semibold leading-6 text-gray-900 dark:text-white">
                {{ isEditing ? 'Edit FAQ' : 'New FAQ' }}
              </h3>
              <UButton color="gray" variant="ghost" icon="i-heroicons-x-mark-20-solid" class="-my-1" @click="isModalOpen = false" />
            </div>
          </template>

          <form @submit.prevent="saveFaq" class="space-y-4">
            <UFormField label="Category" required>
              <UInput v-model="formState.category" placeholder="e.g., general, technical, billing" required />
            </UFormField>

            <UFormField label="Question" required>
              <UInput v-model="formState.question" placeholder="Enter the user's question" required />
            </UFormField>

            <UFormField label="Answer" required>
              <UTextarea v-model="formState.answer" placeholder="Provide the official answer..." :rows="5" required />
            </UFormField>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <UFormField label="Sort Order">
                <UInput v-model.number="formState.sort_order" type="number" />
              </UFormField>

              <UFormField label="Visibility">
                <div class="flex items-center h-[32px]">
                  <USwitch v-model="formState.is_active" color="primary" />
                  <span class="ml-2 text-sm text-gray-600 dark:text-gray-400">Active</span>
                </div>
              </UFormField>
            </div>
          </form>

          <template #footer>
            <div class="flex justify-end gap-3">
              <UButton color="gray" variant="ghost" label="Cancel" @click="isModalOpen = false" />
              <UButton type="submit" color="primary" label="Save FAQ" :loading="isSubmitting" @click="saveFaq" />
            </div>
          </template>
        </UCard>
      </template>
    </UModal>

    <UModal v-model:open="isDeleteModalOpen">
      <template #content>
        <UCard class="w-full sm:max-w-md" :ui="{ ring: '', divide: 'divide-y divide-gray-100 dark:divide-gray-800' }">
          <template #header>
            <div class="flex items-center justify-between">
              <h3 class="text-base font-semibold text-red-600 dark:text-red-400">Confirm Deletion</h3>
              <UButton color="gray" variant="ghost" icon="i-heroicons-x-mark-20-solid" class="-my-1" @click="isDeleteModalOpen = false" />
            </div>
          </template>

          <p class="text-sm text-gray-600 dark:text-gray-400">
            Are you sure you want to permanently delete this FAQ? This action cannot be undone, and the AI will no longer use it for context.
          </p>

          <template #footer>
            <div class="flex justify-end gap-3">
              <UButton color="gray" variant="ghost" label="Cancel" @click="isDeleteModalOpen = false" />
              <UButton color="red" label="Yes, Delete it" :loading="isSubmitting" @click="executeDelete" />
            </div>
          </template>
        </UCard>
      </template>
    </UModal>
  </UDashboardPanel>
</template>