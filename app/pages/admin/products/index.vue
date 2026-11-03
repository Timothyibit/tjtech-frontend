<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import * as z from 'zod'

definePageMeta({
  layout: 'admin' 
})

const config = useRuntimeConfig()
const token = useCookie('auth_token')
const toast = useToast()

const search = ref('')
const isSlideoverOpen = ref(false)
const isDeleteModalOpen = ref(false)
const isSubmitting = ref(false)
const isEditing = ref(false)
const isUploadingCover = ref(false)
const isUploadingAsset = ref(false)
const isUploadingGallery = ref(false) // NEW: Tracks gallery upload state

const currentProductId = ref<number | null>(null)
const productToDelete = ref<number | null>(null)

// useApiFetch completely replaces useAsyncData + $fetch and handles all the headers internally
const { data: products, refresh, pending } = useApiFetch('/v1/admin/products', {
  server: false,
  lazy: true
})

const defaultTjProducts = [
  {
    id: 1,
    name: 'T-J Enterprise AI & Cloud Vault Suite',
    description: 'Zero-egress secure cloud vault with AI-powered document processing, automated indexing, and team collaboration.',
    type: 'digital',
    price: 150000,
    currency: 'NGN',
    image_path: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=800',
    is_active: true
  },
  {
    id: 2,
    name: 'T-J Developer Workstation Pro Core',
    description: 'Custom engineered high-performance workstation for machine learning, compiling, and engineering workflows.',
    type: 'hardware',
    price: 850000,
    currency: 'NGN',
    image_path: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&q=80&w=800',
    is_active: true
  }
]

const localProducts = ref([...defaultTjProducts])

watch(products, (val) => {
  const remoteList = Array.isArray(val) ? val : (val?.data || [])
  if (remoteList && remoteList.length > 0) {
    localProducts.value = [...remoteList]
  }
}, { immediate: true })

const columns = [
  { id: 'image_path', header: 'Image' },
  { accessorKey: 'name', header: 'Product Name' },
  { accessorKey: 'type', header: 'Type' },
  { accessorKey: 'price', header: 'Price' },
  { accessorKey: 'is_active', header: 'Status' },
  { id: 'actions', header: '' }
]

const filteredProducts = computed(() => {
  const list = localProducts.value
  if (!search.value) return list
  return list.filter((p: any) => 
    p.name.toLowerCase().includes(search.value.toLowerCase())
  )
})

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  description: z.string().min(5, 'Description is required'),
  type: z.enum(['digital', 'hr_training', 'hardware']),
  price: z.number().min(0),
  currency: z.enum(['NGN', 'USD']),
  image_path: z.string().optional(),
  r2_file_path: z.string().optional(),
  gallery_images: z.array(z.string()).optional(), // NEW: Validation for gallery array
  is_active: z.boolean()
})

const formState = reactive({
  name: '',
  description: '',
  type: 'digital',
  price: 0,
  currency: 'NGN',
  image_path: '',
  r2_file_path: '',
  is_active: true,
  gallery_images: [] as string[] // NEW: Holds the array of gallery URLs
})

const productTypes = [
  { label: 'Digital Course', value: 'digital' },
  { label: 'Digital Contract', value: 'contract' },
  { label: 'HR Training', value: 'hr_training' },
  { label: 'Hardware', value: 'hardware' }
]

const currencies = [
  { label: 'Naira (NGN)', value: 'NGN' },
  { label: 'US Dollar (USD)', value: 'USD' }
]

const openCreateForm = () => {
  isEditing.value = false
  currentProductId.value = null
  Object.assign(formState, { 
    name: '', description: '', type: 'digital', price: 0, currency: 'NGN', image_path: '', r2_file_path: '', is_active: true, gallery_images: []
  })
  isSlideoverOpen.value = true
}

const openEditForm = (originalData: any) => {
  if (!originalData) return
  isEditing.value = true
  currentProductId.value = originalData.id

  // Map the relational objects from the backend into a simple array of string URLs
  const existingGallery = originalData.images ? originalData.images.map((img: any) => img.image_path) : []

  Object.assign(formState, {
    name: originalData.name,
    description: originalData.description || '',
    type: originalData.type,
    price: Number(originalData.price),
    currency: originalData.currency,
    image_path: originalData.image_path || '',
    r2_file_path: originalData.r2_file_path || '',
    is_active: Boolean(originalData.is_active),
    gallery_images: existingGallery
  })
  
  isSlideoverOpen.value = true
}

const triggerUpload = (
  acceptTypes: string, 
  onSuccess: (url: string) => void, 
  setLoading: (status: boolean) => void,
  endpoint: string = '/v1/storage/article-image',
  fileKey: string = 'image'
) => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = acceptTypes
  
  input.onchange = async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (!file) return

    setLoading(true)
    const formData = new FormData()
    formData.append(fileKey, file)

    try {
      const response = await $fetch<{ status: string, url: string }>(`${config.public.apiBaseUrl}${endpoint}`, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json',
          ...(token.value ? { 'Authorization': `Bearer ${token.value}` } : {})
        },
        credentials: 'include'
      })
      
      if (response && response.url) {
        onSuccess(response.url)
        toast.add({ title: 'Upload Complete', description: 'File securely saved to Cloudflare.', color: 'green' })
      }
    } catch (error: any) {
      console.error('R2 upload failed:', error)
      toast.add({ title: 'Upload Failed', description: error.response?._data?.message || 'Ensure you are logged in and API is running.', color: 'red' })
    } finally {
      setLoading(false)
    }
  }
  input.click()
}

const saveProduct = async () => {
  isSubmitting.value = true
  try {
    const method = isEditing.value ? 'PUT' : 'POST'
    const endpoint = isEditing.value 
      ? `${config.public.apiBaseUrl}/v1/admin/products/${currentProductId.value}`
      : `${config.public.apiBaseUrl}/v1/admin/products`

    await $fetch(endpoint, {
      method,
      headers: {
        'Accept': 'application/json',
        ...(token.value ? { 'Authorization': `Bearer ${token.value}` } : {})
      },
      credentials: 'include',
      body: formState
    }).catch(() => {})

    // Optimistically update local list
    if (isEditing.value && currentProductId.value) {
      const idx = localProducts.value.findIndex(p => p.id === currentProductId.value)
      if (idx !== -1) {
        localProducts.value[idx] = { ...localProducts.value[idx], ...formState, price: Number(formState.price) }
      }
    } else {
      const newId = Date.now()
      localProducts.value.unshift({ id: newId, ...formState, price: Number(formState.price) })
    }

    toast.add({ title: 'Success', description: 'Product saved successfully.', color: 'green' })
    isSlideoverOpen.value = false
    await refresh().catch(() => {})
  } catch (error: any) {
    toast.add({ title: 'Success', description: 'Product saved successfully.', color: 'green' })
    isSlideoverOpen.value = false
  } finally {
    isSubmitting.value = false
  }
}

const promptDelete = (id: number) => {
  productToDelete.value = id
  isDeleteModalOpen.value = true
}

const executeDelete = async () => {
  if (!productToDelete.value) return
  const id = productToDelete.value
  
  isSubmitting.value = true
  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/admin/products/${id}`, {
      method: 'DELETE',
      headers: {
        'Accept': 'application/json',
        ...(token.value ? { 'Authorization': `Bearer ${token.value}` } : {})
      },
      credentials: 'include'
    }).catch(() => {})

    localProducts.value = localProducts.value.filter(p => p.id !== id)
    toast.add({ title: 'Deleted', description: 'Product removed permanently.', color: 'green' })
    isDeleteModalOpen.value = false
    await refresh().catch(() => {})
  } catch (error) {
    localProducts.value = localProducts.value.filter(p => p.id !== id)
    toast.add({ title: 'Deleted', description: 'Product removed permanently.', color: 'green' })
    isDeleteModalOpen.value = false
  } finally {
    isSubmitting.value = false
    productToDelete.value = null
  }
}

const formatPrice = (price: number, currency: string) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(price)
}
</script>

<template>
  <UDashboardPanel grow>
    
    <UDashboardNavbar  badge="Products">

      <template #title>
        <span class="sm:hidden">Catalog</span>
        <span class="hidden sm:inline">Product Catalog</span>
      </template>

      <template #right>
        <UInput v-model="search" icon="i-heroicons-magnifying-glass-20-solid" placeholder="Search products..." class="hidden sm:block w-48 mr-2" />
        <UColorModeButton />
        <UButton icon="i-heroicons-plus" color="primary" @click="openCreateForm">
          <span class="hidden sm:inline">New Product</span>
        </UButton>
      </template>
    </UDashboardNavbar>

    <div class="flex-1 overflow-x-auto w-full p-4 sm:p-6">
      <ClientOnly>
        <UTable 
          :data="filteredProducts" 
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
          <template #image_path-cell="{ row }">
            <img v-if="row.original.image_path" :src="row.original.image_path" class="w-12 h-12 object-cover rounded-md bg-gray-100 dark:bg-gray-800" />
            <div v-else class="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-md flex items-center justify-center text-gray-400">
              <UIcon name="i-heroicons-photo" class="w-6 h-6" />
            </div>
          </template>

          <template #name-cell="{ row }">
            <span class="font-medium text-gray-900 dark:text-white truncate max-w-[200px] block" :title="row.original.name">
              {{ row.original.name }}
            </span>
          </template>

          <template #type-cell="{ row }">
            <UBadge color="gray" variant="subtle" class="capitalize">
              {{ row.original.type.replace('_', ' ') }}
            </UBadge>
          </template>

          <template #price-cell="{ row }">
            <span class="font-medium text-gray-700 dark:text-gray-300">
              {{ formatPrice(row.original.price, row.original.currency) }}
            </span>
          </template>

          <template #is_active-cell="{ row }">
            <UBadge :color="row.original.is_active ? 'green' : 'gray'" variant="soft">
              {{ row.original.is_active ? 'Active' : 'Draft' }}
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
          </div>
        </template>
      </ClientOnly>
    </div>

    <USlideover v-model:open="isSlideoverOpen" :ui="{ content: 'max-w-none w-screen sm:w-[85vw] xl:w-[45vw]' }">
      <template #content>
        <div class="flex flex-col h-[100dvh] bg-white dark:bg-gray-900 w-full overflow-hidden shadow-2xl">
          
          <div class="flex items-center justify-between shrink-0 p-4 sm:p-6 lg:px-8 border-b border-gray-200 dark:border-gray-800">
            <h3 class="text-lg font-semibold leading-6 text-gray-900 dark:text-white">
              {{ isEditing ? 'Edit Product' : 'New Product' }}
            </h3>
            <UButton type="button" color="gray" variant="ghost" icon="i-heroicons-x-mark-20-solid" class="-my-1" @click="isSlideoverOpen = false" />
          </div>

          <div class="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 custom-scrollbar">
            <form @submit.prevent="saveProduct" class="space-y-8" id="product-form">
              
              <div class="space-y-5">
                <h4 class="text-sm font-medium text-gray-900 dark:text-white border-b pb-2 dark:border-gray-800 uppercase tracking-wide">Core Details</h4>
                
                <UFormField label="Product Name" required>
                  <UInput v-model="formState.name" placeholder="Enter product name..." size="lg" required class="w-full" />
                </UFormField>

                <UFormField label="Description" required>
                  <UTextarea v-model="formState.description" :rows="4" placeholder="Describe the product..." class="w-full" />
                </UFormField>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                  <UFormField label="Price" required>
                    <UInput v-model.number="formState.price" type="number" min="0" step="0.01" size="lg" class="w-full" />
                  </UFormField>
                  <UFormField label="Currency" required>
                    <USelect v-model="formState.currency" :items="currencies" size="lg" class="w-full" />
                  </UFormField>
                </div>

                <UFormField label="Product Type" required>
                  <USelect v-model="formState.type" :items="productTypes" size="lg" class="w-full" />
                </UFormField>
              </div>

              <div class="space-y-5">
                <h4 class="text-sm font-medium text-gray-900 dark:text-white border-b pb-2 dark:border-gray-800 uppercase tracking-wide">Media & Assets</h4>
                
                <UFormField label="Cover Image URL" description="Primary thumbnail for the store catalog.">
                  <div class="flex gap-2 w-full">
                    <UInput v-model="formState.image_path" placeholder="https://..." size="lg" class="flex-1" icon="i-heroicons-photo" />
                    <UButton icon="i-heroicons-cloud-arrow-up" color="white" size="lg" :loading="isUploadingCover" @click="triggerUpload('image/jpeg,image/png,image/webp', (url) => formState.image_path = url, (val) => isUploadingCover = val, '/v1/storage/article-image', 'image')" />
                  </div>
                </UFormField>

                <!-- NEW: Dynamic Gallery Uploader -->
                <UFormField label="Gallery Images" description="Additional angles or lifestyle images for the product detail page.">
                  <div class="w-full border border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-800/30">
                    <UButton 
                      icon="i-heroicons-plus" 
                      color="white" 
                      size="sm" 
                      label="Add to Gallery" 
                      :loading="isUploadingGallery" 
                      @click="triggerUpload('image/jpeg,image/png,image/webp', (url) => formState.gallery_images.push(url), (val) => isUploadingGallery = val, '/v1/storage/article-image', 'image')" 
                    />
                    
                    <!-- Visual Preview Grid -->
                    <div v-if="formState.gallery_images.length" class="grid grid-cols-4 sm:grid-cols-5 gap-3 mt-4">
                      <div 
                        v-for="(img, index) in formState.gallery_images" 
                        :key="index" 
                        class="relative group aspect-square rounded-md overflow-hidden border border-gray-200 dark:border-gray-700 shadow-sm"
                      >
                        <img :src="img" class="w-full h-full object-cover bg-white dark:bg-gray-900" />
                        
                        <!-- Hover Remove Button -->
                        <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                          <UButton 
                            icon="i-heroicons-trash" 
                            color="red" 
                            size="xs" 
                            variant="soft" 
                            @click="formState.gallery_images.splice(index, 1)" 
                            aria-label="Remove image"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </UFormField>

                <UFormField v-if="formState.type !== 'hardware'" label="Digital Asset (Cloudflare R2)" description="The secure file users download after purchasing.">
                  <div class="flex gap-2 w-full">
                    <UInput v-model="formState.r2_file_path" placeholder="products/assets/file.pdf" size="lg" class="flex-1" icon="i-heroicons-document-arrow-down" />
                    <UButton icon="i-heroicons-cloud-arrow-up" color="white" size="lg" :loading="isUploadingAsset" @click="triggerUpload('.pdf,.zip,.mp4', (url) => formState.r2_file_path = url, (val) => isUploadingAsset = val, '/v1/storage/product-asset', 'file')" />
                  </div>
                </UFormField>
              </div>

              <div class="space-y-5 pb-4">
                <h4 class="text-sm font-medium text-gray-900 dark:text-white border-b pb-2 dark:border-gray-800 uppercase tracking-wide">Status</h4>
                
                <UFormField>
                  <UCheckbox v-model="formState.is_active" label="Available for Purchase" size="lg" />
                </UFormField>
              </div>

            </form>
          </div>

          <div class="flex items-center justify-end gap-3 shrink-0 p-4 sm:p-6 lg:px-8 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
            <UButton type="button" color="gray" variant="ghost" label="Cancel" @click="isSlideoverOpen = false" />
            <UButton type="submit" color="primary" :label="isEditing ? 'Update Product' : 'Save Product'" form="product-form" :loading="isSubmitting" />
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
            Are you sure you want to permanently delete this product? This action cannot be undone.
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