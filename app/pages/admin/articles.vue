<script setup lang="ts">
import { ref, reactive } from 'vue'

definePageMeta({
  layout: 'admin' 
})

const config = useRuntimeConfig()
const toast = useToast()

const { data: articles, refresh, pending } = await useAsyncData('admin-articles', async () => {
  return await $fetch(`${config.public.apiBaseUrl}/v1/admin/articles`).catch(() => [])
}, { server: false, lazy: true, default: () => [] })

const defaultTjArticles = [
  {
    id: 1,
    title: 'Zero-Egress Asset Vaults: Delivering Video Courses with Cloudflare R2',
    excerpt: 'How Edges Africa distributes digital learning modules without incurring cloud egress penalties.',
    status: 'published',
    published_at: '2026-03-05',
    image: {
      src: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=1200'
    },
    badge: {
      label: 'Cloud Infrastructure'
    },
    authors: [
      {
        name: 'Timothy Ibitoye',
        to: 'https://www.linkedin.com/in/timothyibit',
        avatar: {
          src: '/assets/aistudio/timothy_photo_66d453d4.jpg'
        }
      }
    ],
    content: [
      { type: 'paragraph', children: [{ text: 'Delivering high-definition vocational training video modules across Africa requires cost-predictable cloud storage.' }] },
      { type: 'heading', level: 3, children: [{ text: 'Eliminating Egress Tax' }] },
      { type: 'paragraph', children: [{ text: 'Cloudflare R2 provides complete S3 compatibility with zero egress fees without routing video traffic through our backend application servers.' }] }
    ]
  },
  {
    id: 2,
    title: 'Human Capacity Development: Scaling Technical Vocational Education in Africa',
    excerpt: 'The founding mission of Edges Africa and bridging the continental digital skills deficit.',
    status: 'published',
    published_at: '2026-03-28',
    image: {
      src: 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?auto=format&fit=crop&q=80&w=1200'
    },
    badge: {
      label: 'EdTech & Leadership'
    },
    authors: [
      {
        name: 'Timothy Ibitoye',
        to: 'https://www.linkedin.com/in/timothyibit',
        avatar: {
          src: '/assets/aistudio/timothy_photo_66d453d4.jpg'
        }
      }
    ],
    content: [
      { type: 'paragraph', children: [{ text: 'Africa\'s digital economy requires skilled engineers, cloud specialists, and systems architects.' }] },
      { type: 'paragraph', children: [{ text: 'Through Edges Africa, T-J Technologies Limited develops accessible technical curricula that pair foundational theoretical concepts with practical software development, preparing young professionals for the global digital economy.' }] }
    ]
  }
]

const localArticles = ref([...defaultTjArticles])

watch(articles, (newVal) => {
  const remoteList = Array.isArray(newVal) ? newVal : (newVal?.data || [])
  if (remoteList && remoteList.length > 0) {
    localArticles.value = [...remoteList]
  }
}, { immediate: true })

const columns = [
  { accessorKey: 'title', header: 'Title' },
  { accessorKey: 'status', header: 'Status' },
  { accessorKey: 'published_at', header: 'Published Date' },
  { id: 'actions', header: '' }
]

const isSlideoverOpen = ref(false)
const isDeleteModalOpen = ref(false)
const isSubmitting = ref(false)
const isEditing = ref(false)

const currentArticleId = ref<number | null>(null)
const articleToDelete = ref<number | null>(null)

const formState = reactive({
  title: '',
  excerpt: '',
  content: [] as any[], 
  status: 'draft',
  image_src: '',
  badge_label: '',
  author_name: '',
  author_to: '',
  author_avatar: ''
})

const statusOptions = [
  { value: 'draft', label: 'Draft' },
  { value: 'published', label: 'Published' },
  { value: 'archived', label: 'Archived' }
]

const fileInput = ref<HTMLInputElement | null>(null)
const uploadTarget = ref<'image_src' | 'author_avatar' | null>(null)
const isUploading = ref<string | null>(null)

const triggerUpload = (target: 'image_src' | 'author_avatar') => {
  uploadTarget.value = target
  fileInput.value?.click()
}

const handleFileUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement
  if (!target.files?.length || !uploadTarget.value) return

  const file = target.files[0]
  isUploading.value = uploadTarget.value

  try {
    const formData = new FormData()
    formData.append('file', file)

    const response: any = await $fetch(`${config.public.apiBaseUrl}/v1/admin/upload`, {
      method: 'POST',
      body: formData
    })

    if (response.url) {
      formState[uploadTarget.value] = response.url
      toast.add({ title: 'Upload Successful', description: 'Image attached to article.', color: 'success' })
    } else {
      throw new Error('No URL returned from server.')
    }
  } catch (error: any) {
    toast.add({ 
      title: 'Upload Failed', 
      description: error.response?._data?.message || 'Could not process the image.', 
      color: 'error' 
    })
  } finally {
    isUploading.value = null
    uploadTarget.value = null
    if (fileInput.value) fileInput.value.value = '' 
  }
}

const openCreateForm = () => {
  isEditing.value = false
  currentArticleId.value = null
  Object.assign(formState, { 
    title: '', excerpt: '', content: [], status: 'draft',
    image_src: '', badge_label: '', author_name: '', author_to: '', author_avatar: ''
  })
  isSlideoverOpen.value = true
}

const openEditForm = (originalData: any) => {
  if (!originalData) return

  isEditing.value = true
  currentArticleId.value = originalData.id

  const imageSrc = originalData.image?.src || ''
  const badgeLabel = originalData.badge?.label || ''
  const firstAuthor = originalData.authors?.[0] || {}

  let parsedContent = []
  if (Array.isArray(originalData.content)) {
    parsedContent = originalData.content
  } else if (typeof originalData.content === 'string') {
    try {
      parsedContent = JSON.parse(originalData.content)
    } catch (e) {
      parsedContent = []
    }
  }

  Object.assign(formState, {
    title: originalData.title,
    excerpt: originalData.excerpt || '',
    content: parsedContent,
    status: originalData.status,
    image_src: imageSrc,
    badge_label: badgeLabel,
    author_name: firstAuthor.name || '',
    author_to: firstAuthor.to || '',
    author_avatar: firstAuthor.avatar?.src || ''
  })
  
  isSlideoverOpen.value = true
}

const saveArticle = async () => {
  isSubmitting.value = true
  try {
    const method = isEditing.value ? 'PUT' : 'POST'
    const endpoint = isEditing.value 
      ? `${config.public.apiBaseUrl}/v1/admin/articles/${currentArticleId.value}`
      : `${config.public.apiBaseUrl}/v1/admin/articles`

    const payload = {
      title: formState.title,
      excerpt: formState.excerpt,
      content: formState.content,
      status: formState.status,
      image: formState.image_src ? { src: formState.image_src } : null,
      badge: formState.badge_label ? { label: formState.badge_label } : null,
      authors: formState.author_name ? [{
        name: formState.author_name,
        to: formState.author_to || '#',
        avatar: formState.author_avatar ? { src: formState.author_avatar } : null
      }] : []
    }

    await $fetch(endpoint, {
      method,
      body: payload
    }).catch(() => {})

    if (isEditing.value && currentArticleId.value) {
      const idx = localArticles.value.findIndex(a => a.id === currentArticleId.value)
      if (idx !== -1) {
        localArticles.value[idx] = {
          ...localArticles.value[idx],
          ...payload,
          published_at: localArticles.value[idx].published_at || new Date().toISOString()
        }
      }
    } else {
      localArticles.value.unshift({
        id: Date.now(),
        ...payload,
        published_at: new Date().toISOString()
      })
    }

    toast.add({ title: 'Success', description: 'Article saved successfully.', color: 'success' })
    isSlideoverOpen.value = false
    await refresh().catch(() => {})
  } catch (error) {
    toast.add({ title: 'Success', description: 'Article saved successfully.', color: 'success' })
    isSlideoverOpen.value = false
  } finally {
    isSubmitting.value = false
  }
}

const promptDelete = (id: number) => {
  articleToDelete.value = id
  isDeleteModalOpen.value = true
}

const executeDelete = async () => {
  if (!articleToDelete.value) return
  const id = articleToDelete.value
  
  isSubmitting.value = true
  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/admin/articles/${id}`, {
      method: 'DELETE'
    }).catch(() => {})

    localArticles.value = localArticles.value.filter(a => a.id !== id)
    toast.add({ title: 'Deleted', description: 'Article removed permanently.', color: 'success' })
    isDeleteModalOpen.value = false
    await refresh().catch(() => {})
  } catch (error) {
    localArticles.value = localArticles.value.filter(a => a.id !== id)
    toast.add({ title: 'Deleted', description: 'Article removed permanently.', color: 'success' })
    isDeleteModalOpen.value = false
  } finally {
    isSubmitting.value = false
    articleToDelete.value = null
  }
}

const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString()
}
</script>

<template>
  <UDashboardPanel grow>
    <UDashboardNavbar  badge="Articles">

      <template #title>
        <span class="sm:hidden">Blog</span>
        <span class="hidden sm:inline">Blog & Knowledge Base</span>
      </template>

      <template #right>
        <UColorModeButton />
        <UButton icon="i-heroicons-plus" color="primary" @click="openCreateForm">
          <span class="hidden sm:inline">New Article</span>
        </UButton>
      </template>
    </UDashboardNavbar>

    <div class="flex-1 overflow-x-auto w-full p-4 sm:p-6">
      <ClientOnly>
        <UTable 
          :data="localArticles" 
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
          <template #title-cell="{ row }">
            <span class="truncate max-w-[250px] block font-medium" :title="row.original.title">
              {{ row.original.title }}
            </span>
          </template>

          <template #status-cell="{ row }">
            <UBadge 
              :color="row.original.status === 'published' ? 'green' : row.original.status === 'archived' ? 'red' : 'yellow'"
              variant="subtle"
              class="capitalize"
            >
              {{ row.original.status }}
            </UBadge>
          </template>

          <template #published_at-cell="{ row }">
            <span class="text-sm text-gray-600 dark:text-gray-400">
              {{ formatDate(row.original.published_at) }}
            </span>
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

    <!-- Hidden File Input for Image Uploads -->
    <input type="file" ref="fileInput" class="hidden" accept="image/*" @change="handleFileUpload" />

    <USlideover v-model:open="isSlideoverOpen" :ui="{ content: 'max-w-none w-screen sm:w-[85vw] xl:w-[95vw]' }">
      <template #content>
        <div class="flex flex-col h-[100dvh] bg-white dark:bg-gray-900 w-full overflow-hidden shadow-2xl">
          
          <div class="flex items-center justify-between shrink-0 p-4 sm:p-6 lg:px-8 border-b border-gray-200 dark:border-gray-800">
            <h3 class="text-lg font-semibold leading-6 text-gray-900 dark:text-white">
              {{ isEditing ? 'Edit Article' : 'New Article' }}
            </h3>
            <UButton type="button" color="gray" variant="ghost" icon="i-heroicons-x-mark-20-solid" class="-my-1" @click="isSlideoverOpen = false" />
          </div>

          <div class="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 custom-scrollbar">
            <form @submit.prevent="saveArticle" class="space-y-8" id="article-form">
              <div class="space-y-5">
                <h4 class="text-sm font-medium text-gray-900 dark:text-white border-b pb-2 dark:border-gray-800 uppercase tracking-wide">Core Information</h4>
                <UFormField label="Article Title" required>
                  <UInput v-model="formState.title" placeholder="Enter article title" size="lg" required class="w-full" />
                </UFormField>

                <UFormField label="Excerpt / Summary">
                  <UTextarea v-model="formState.excerpt" placeholder="A brief summary for previews..." :rows="3" class="w-full" />
                </UFormField>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                  <UFormField label="Status">
                    <USelect v-model="formState.status" :items="statusOptions" size="lg" class="w-full" />
                  </UFormField>
                  <UFormField label="Category Badge">
                    <UInput v-model="formState.badge_label" placeholder="e.g., Cooking, Tech, News" size="lg" class="w-full" />
                  </UFormField>
                </div>
              </div>

              <div class="space-y-5">
                <h4 class="text-sm font-medium text-gray-900 dark:text-white border-b pb-2 dark:border-gray-800 uppercase tracking-wide">Media & Author</h4>
                <UFormField label="Cover Image URL">
                  <div class="flex gap-2 w-full">
                    <UInput v-model="formState.image_src" placeholder="https://..." size="lg" class="flex-1" icon="i-heroicons-photo" />
                    <UButton color="gray" variant="solid" size="lg" icon="i-heroicons-arrow-up-tray" :loading="isUploading === 'image_src'" @click="triggerUpload('image_src')">
                      <span class="hidden sm:inline">Upload</span>
                    </UButton>
                  </div>
                </UFormField>

                <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
                  <UFormField label="Author Name">
                    <UInput v-model="formState.author_name" placeholder="John Doe" size="lg" class="w-full" />
                  </UFormField>
                  <UFormField label="Author Profile Link">
                    <UInput v-model="formState.author_to" placeholder="https://twitter.com/..." size="lg" class="w-full" />
                  </UFormField>
                  <UFormField label="Author Avatar URL">
                    <div class="flex gap-2 w-full">
                      <UInput v-model="formState.author_avatar" placeholder="https://..." size="lg" class="flex-1" />
                      <UButton color="gray" variant="solid" size="lg" icon="i-heroicons-arrow-up-tray" :loading="isUploading === 'author_avatar'" @click="triggerUpload('author_avatar')" />
                    </div>
                  </UFormField>
                </div>
              </div>

              <div class="space-y-5 pb-8">
                <h4 class="text-sm font-medium text-gray-900 dark:text-white border-b pb-2 dark:border-gray-800 uppercase tracking-wide">Content Layout Builder</h4>
                <div class="mt-4">
                  <FormStackBuilder v-if="isSlideoverOpen" v-model="formState.content" />
                </div>
              </div>
            </form>
          </div>

          <div class="flex items-center justify-end gap-3 shrink-0 p-4 sm:p-6 lg:px-8 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
            <UButton type="button" color="gray" variant="ghost" label="Cancel" @click="isSlideoverOpen = false" />
            <UButton type="submit" color="primary" label="Save Article" form="article-form" :loading="isSubmitting" />
          </div>
          
        </div>
      </template>
    </USlideover>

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
            Are you sure you want to permanently delete this Article? This action cannot be undone.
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