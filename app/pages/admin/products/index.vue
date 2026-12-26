<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'

definePageMeta({
  layout: 'admin'
})

const config = useRuntimeConfig()
const { getStoredToken } = useUserSession()
const toast = useToast()

const search = ref('')
const isSlideoverOpen = ref(false)
const isDeleteModalOpen = ref(false)
const isSubmitting = ref(false)
const isEditing = ref(false)
const isUploadingCover = ref(false)
const isUploadingAsset = ref(false)
const isUploadingGallery = ref(false)

const currentProductId = ref<number | null>(null)
const productToDelete = ref<number | null>(null)

const { data: remoteProducts, refresh, pending, error } = useApiFetch('/v1/admin/products', {
  server: false,
  lazy: true
})

const { syncProductsFromApi, upsertProduct, removeProduct } = useTjStoreData()

const backendProducts = computed<any[]>(() => {
  const val: any = remoteProducts.value
  if (!val) return []
  return Array.isArray(val) ? val : (val?.data || [])
})

watch(backendProducts, (val) => {
  if (val.length > 0) syncProductsFromApi(val)
}, { immediate: true })

const columns = [
  { id: 'image_path', header: 'Image' },
  { accessorKey: 'name', header: 'Product Name' },
  { accessorKey: 'type', header: 'Type' },
  { id: 'quantity_rule', header: 'Quantity & Stock' },
  { accessorKey: 'price', header: 'Price' },
  { accessorKey: 'is_active', header: 'Status' },
  { id: 'actions', header: '' }
]

const filteredProducts = computed(() => {
  const list = backendProducts.value
  if (!search.value) return list
  return list.filter((p: any) =>
    (p.name || '').toLowerCase().includes(search.value.toLowerCase()) ||
    (p.sku || '').toLowerCase().includes(search.value.toLowerCase())
  )
})

const formState = reactive({
  name: '',
  description: '',
  type: 'digital',
  price: 0,
  currency: 'NGN',
  sku: '',
  allow_quantity: false,
  stock_quantity: null as number | null,
  highlightsText: '',
  image_path: '',
  r2_file_path: '',
  is_active: true,
  gallery_images: [] as string[]
})

const productTypes = [
  { label: 'Digital Course', value: 'digital' },
  { label: 'Digital Contract', value: 'contract' },
  { label: 'HR Training', value: 'hr_training' },
  { label: 'Hardware (Physical)', value: 'hardware' }
]

const currencies = [
  { label: 'Naira (NGN)', value: 'NGN' },
  { label: 'US Dollar (USD)', value: 'USD' }
]

watch(() => formState.type, (newType, oldType) => {
  if (!isEditing.value && newType !== oldType) {
    formState.allow_quantity = newType === 'hardware'
  }
})

const openCreateForm = () => {
  isEditing.value = false
  currentProductId.value = null
  Object.assign(formState, {
    name: '',
    description: '',
    type: 'digital',
    price: 0,
    currency: 'NGN',
    sku: '',
    allow_quantity: false,
    stock_quantity: null,
    highlightsText: '',
    image_path: '',
    r2_file_path: '',
    is_active: true,
    gallery_images: []
  })
  isSlideoverOpen.value = true
}

const openEditForm = (originalData: any) => {
  if (!originalData) return
  isEditing.value = true
  currentProductId.value = originalData.id

  const existingGallery = originalData.images ? originalData.images.map((img: any) => img.image_path) : []
  const effectiveAllowQty = typeof originalData.effective_allow_quantity === 'boolean'
    ? originalData.effective_allow_quantity
    : (originalData.allow_quantity !== null && originalData.allow_quantity !== undefined
        ? Boolean(originalData.allow_quantity)
        : originalData.type === 'hardware')

  Object.assign(formState, {
    name: originalData.name,
    description: originalData.description || '',
    type: originalData.type,
    price: Number(originalData.price),
    currency: originalData.currency,
    sku: originalData.sku || '',
    allow_quantity: effectiveAllowQty,
    stock_quantity: originalData.stock_quantity !== null && originalData.stock_quantity !== undefined ? Number(originalData.stock_quantity) : null,
    highlightsText: Array.isArray(originalData.highlights) ? originalData.highlights.join('\n') : '',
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
  endpoint: string = '/v1/admin/storage/article-image',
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
      const authToken = getStoredToken()
      const response = await $fetch<{ status: string; url: string }>(`${config.public.apiBaseUrl}${endpoint}`, {
        method: 'POST',
        body: formData,
        headers: {
          Accept: 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
        },
        credentials: 'include'
      })

      if (response && response.url) {
        onSuccess(response.url)
        toast.add({ title: 'Upload Complete', description: 'File securely saved.', color: 'success' })
      }
    } catch (err: any) {
      toast.add({
        title: 'Upload Failed',
        description: err.response?._data?.message || 'Upload failed. Please sign in again and check your connection.',
        color: 'error'
      })
    } finally {
      setLoading(false)
    }
  }
  input.click()
}

const saveProduct = async () => {
  isSubmitting.value = true
  try {
    const authToken = getStoredToken()
    const method = isEditing.value ? 'PUT' : 'POST'
    const endpoint = isEditing.value
      ? `${config.public.apiBaseUrl}/v1/admin/products/${currentProductId.value}`
      : `${config.public.apiBaseUrl}/v1/admin/products`

    const parsedHighlights = formState.highlightsText
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean)

    const payload = {
      name: formState.name,
      description: formState.description,
      type: formState.type,
      price: Number(formState.price),
      currency: formState.currency,
      sku: formState.sku.trim() || null,
      allow_quantity: Boolean(formState.allow_quantity),
      stock_quantity: formState.stock_quantity !== null && formState.stock_quantity !== ('' as any)
        ? Number(formState.stock_quantity)
        : null,
      highlights: parsedHighlights.length > 0 ? parsedHighlights : null,
      image_path: formState.image_path,
      r2_file_path: formState.r2_file_path,
      is_active: Boolean(formState.is_active),
      gallery_images: formState.gallery_images
    }

    const savedRes: any = await $fetch(endpoint, {
      method,
      headers: {
        Accept: 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
      },
      credentials: 'include',
      body: payload
    })

    const savedProduct = savedRes?.data || savedRes?.product || (savedRes?.id ? savedRes : null)
    if (savedProduct) {
      upsertProduct(
        {
          ...payload,
          ...savedProduct,
          price: Number(formState.price)
        },
        isEditing.value ? currentProductId.value : savedProduct.id
      )
    }

    toast.add({ title: 'Success', description: 'Product saved successfully.', color: 'success' })
    isSlideoverOpen.value = false
    await refresh()
  } catch (err: any) {
    toast.add({
      title: 'Save Failed',
      description: err?.response?._data?.message || err?.data?.message || 'Could not save product. Please try again.',
      color: 'error'
    })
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
    const authToken = getStoredToken()
    await $fetch(`${config.public.apiBaseUrl}/v1/admin/products/${id}`, {
      method: 'DELETE',
      headers: {
        Accept: 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
      },
      credentials: 'include'
    })

    removeProduct(id)
    toast.add({ title: 'Deleted', description: 'Product removed permanently.', color: 'success' })
    isDeleteModalOpen.value = false
    await refresh()
  } catch (err: any) {
    toast.add({
      title: 'Delete Failed',
      description: err?.response?._data?.message || 'Could not delete product. Please try again.',
      color: 'error'
    })
  } finally {
    isSubmitting.value = false
    productToDelete.value = null
  }
}

const formatPrice = (price: number | string, currency?: string) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency || 'NGN' }).format(Number(price || 0))
}

const allowsMultiQty = (row: any) => {
  if (typeof row.effective_allow_quantity === 'boolean') return row.effective_allow_quantity
  if (row.allow_quantity !== null && row.allow_quantity !== undefined) return Boolean(row.allow_quantity)
  return row.type === 'hardware'
}
</script>

<template>
  <UDashboardPanel grow>
    <UDashboardNavbar badge="Products">
      <template #title>
        <span class="sm:hidden">Catalog</span>
        <span class="hidden sm:inline">Product Catalog</span>
      </template>

      <template #right>
        <UInput v-model="search" icon="i-heroicons-magnifying-glass-20-solid" placeholder="Search products or SKU..." class="hidden sm:block w-52 mr-2" />
        <UColorModeButton />
        <UButton icon="i-heroicons-plus" color="primary" @click="openCreateForm">
          <span class="hidden sm:inline">New Product</span>
        </UButton>
      </template>
    </UDashboardNavbar>

    <div class="flex-1 overflow-x-auto w-full p-4 sm:p-6">
      <UAlert
        v-if="error"
        icon="i-lucide-alert-triangle"
        color="error"
        variant="subtle"
        title="Unable to Load Products"
        :description="error.message || 'Could not load products right now.'"
        :actions="[{ label: 'Retry', onClick: () => refresh() }]"
        class="mb-4"
      />

      <ClientOnly>
        <UTable
          :data="filteredProducts"
          :columns="columns"
          :loading="pending"
          class="min-w-full"
          :ui="{
            base: 'min-w-[860px] table-fixed border-separate border-spacing-0 w-full',
            thead: '[&>tr]:bg-elevated/50 [&>tr]:after:content-none',
            tbody: '[&>tr]:last:[&>td]:border-b-0',
            th: 'py-2 px-4 first:rounded-l-lg last:rounded-r-lg border-y border-default first:border-l last:border-r',
            td: 'border-b border-default px-4 py-3',
            separator: 'h-0'
          }"
        >
          <template #image_path-cell="{ row }">
            <img v-if="row.original.image_path" :src="row.original.image_path" class="w-12 h-12 object-cover rounded-md bg-gray-100 dark:bg-gray-800">
            <div v-else class="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-md flex items-center justify-center text-gray-400">
              <UIcon name="i-heroicons-photo" class="w-6 h-6" />
            </div>
          </template>

          <template #name-cell="{ row }">
            <div class="max-w-[220px]">
              <span class="font-medium text-gray-900 dark:text-white truncate block" :title="row.original.name">
                {{ row.original.name }}
              </span>
              <span v-if="row.original.sku" class="text-[11px] font-mono text-gray-400">SKU: {{ row.original.sku }}</span>
            </div>
          </template>

          <template #type-cell="{ row }">
            <UBadge color="neutral" variant="subtle" class="capitalize">
              {{ (row.original.type || 'digital').replace('_', ' ') }}
            </UBadge>
          </template>

          <template #quantity_rule-cell="{ row }">
            <div class="text-xs space-y-0.5">
              <p class="font-medium" :class="allowsMultiQty(row.original) ? 'text-primary' : 'text-gray-500 dark:text-gray-400'">
                {{ allowsMultiQty(row.original) ? 'Multi-Quantity Allowed' : 'Single-Unit Only' }}
              </p>
              <p v-if="row.original.stock_quantity !== null && row.original.stock_quantity !== undefined" class="text-gray-500 tabular-nums">
                Stock: {{ row.original.stock_quantity }}
              </p>
              <p v-else class="text-gray-400">Unlimited</p>
            </div>
          </template>

          <template #price-cell="{ row }">
            <span class="font-medium text-gray-700 dark:text-gray-300 tabular-nums">
              {{ formatPrice(row.original.price, row.original.currency) }}
            </span>
          </template>

          <template #is_active-cell="{ row }">
            <UBadge :color="row.original.is_active ? 'success' : 'neutral'" variant="soft">
              {{ row.original.is_active ? 'Active' : 'Draft' }}
            </UBadge>
          </template>

          <template #actions-cell="{ row }">
            <div class="flex justify-end gap-2">
              <UButton icon="i-heroicons-pencil-square" size="sm" color="neutral" variant="ghost" @click.stop="openEditForm(row.original)" />
              <UButton icon="i-heroicons-trash" size="sm" color="error" variant="ghost" @click.stop="promptDelete(row.original.id)" />
            </div>
          </template>
        </UTable>

        <template #fallback>
          <div class="space-y-3">
            <div class="h-10 w-full bg-gray-100 dark:bg-gray-800 rounded-lg animate-pulse" />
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
            <UButton type="button" color="neutral" variant="ghost" icon="i-heroicons-x-mark-20-solid" class="-my-1" @click="isSlideoverOpen = false" />
          </div>

          <div class="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 custom-scrollbar">
            <form id="product-form" class="space-y-8" @submit.prevent="saveProduct">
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

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                  <UFormField label="Product Type" required>
                    <USelect v-model="formState.type" :items="productTypes" size="lg" class="w-full" />
                  </UFormField>
                  <UFormField label="SKU (Optional)">
                    <UInput v-model="formState.sku" placeholder="e.g. TJT-HW-001" size="lg" class="w-full" />
                  </UFormField>
                </div>

                <!-- Quantity & Inventory Controls -->
                <div class="rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-800/30 p-4 space-y-4">
                  <UCheckbox
                    v-model="formState.allow_quantity"
                    label="Allow multiple quantities in cart (enable quantity selector & increment)"
                    description="Auto-enabled for hardware. Turn off for single-license digital products or enable if team seat quantities apply."
                    size="md"
                  />

                  <UFormField label="Stock Quantity (Optional)" description="Leave empty for unlimited / made-to-order inventory.">
                    <UInput
                      v-model.number="formState.stock_quantity"
                      type="number"
                      min="0"
                      placeholder="Unlimited"
                      size="md"
                      class="w-full sm:w-48"
                    />
                  </UFormField>
                </div>

                <UFormField label="Key Highlights (One per line)" description="Shown as key feature checkmarks on the product detail page.">
                  <UTextarea v-model="formState.highlightsText" :rows="3" placeholder="Ready to use out of the box&#10;2-Year Warranty Included" class="w-full" />
                </UFormField>
              </div>

              <div class="space-y-5">
                <h4 class="text-sm font-medium text-gray-900 dark:text-white border-b pb-2 dark:border-gray-800 uppercase tracking-wide">Media &amp; Assets</h4>

                <UFormField label="Cover Image URL" description="Primary thumbnail for the store catalog.">
                  <div class="flex gap-2 w-full">
                    <UInput v-model="formState.image_path" placeholder="https://..." size="lg" class="flex-1" icon="i-heroicons-photo" />
                    <UButton icon="i-heroicons-cloud-arrow-up" color="neutral" variant="outline" size="lg" :loading="isUploadingCover" @click="triggerUpload('image/jpeg,image/png,image/webp', (url) => formState.image_path = url, (val) => isUploadingCover = val, '/v1/admin/storage/article-image', 'image')" />
                  </div>
                </UFormField>

                <UFormField label="Gallery Images" description="Additional angles or lifestyle images for the product detail page.">
                  <div class="w-full border border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-800/30">
                    <UButton
                      icon="i-heroicons-plus"
                      color="neutral"
                      variant="outline"
                      size="sm"
                      label="Add to Gallery"
                      :loading="isUploadingGallery"
                      @click="triggerUpload('image/jpeg,image/png,image/webp', (url) => formState.gallery_images.push(url), (val) => isUploadingGallery = val, '/v1/admin/storage/article-image', 'image')"
                    />

                    <div v-if="formState.gallery_images.length" class="grid grid-cols-4 sm:grid-cols-5 gap-3 mt-4">
                      <div
                        v-for="(img, index) in formState.gallery_images"
                        :key="index"
                        class="relative group aspect-square rounded-md overflow-hidden border border-gray-200 dark:border-gray-700 shadow-sm"
                      >
                        <img :src="img" class="w-full h-full object-cover bg-white dark:bg-gray-900">
                        <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                          <UButton
                            icon="i-heroicons-trash"
                            color="error"
                            size="xs"
                            variant="soft"
                            aria-label="Remove image"
                            @click="formState.gallery_images.splice(index, 1)"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </UFormField>

                <UFormField v-if="formState.type !== 'hardware'" label="Downloadable Digital File" description="The secure file customers download after purchasing.">
                  <div class="flex gap-2 w-full">
                    <UInput v-model="formState.r2_file_path" placeholder="Upload or enter file path (PDF, ZIP, MP4)" size="lg" class="flex-1" icon="i-heroicons-document-arrow-down" />
                    <UButton icon="i-heroicons-cloud-arrow-up" color="neutral" variant="outline" size="lg" :loading="isUploadingAsset" @click="triggerUpload('.pdf,.zip,.mp4', (url) => formState.r2_file_path = url, (val) => isUploadingAsset = val, '/v1/admin/storage/product-asset', 'file')" />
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
            <UButton type="button" color="neutral" variant="ghost" label="Cancel" @click="isSlideoverOpen = false" />
            <UButton type="submit" color="primary" :label="isEditing ? 'Update Product' : 'Save Product'" form="product-form" :loading="isSubmitting" />
          </div>
        </div>
      </template>
    </USlideover>

    <UModal v-model:open="isDeleteModalOpen">
      <template #content>
        <UCard class="w-full sm:max-w-md">
          <template #header>
            <div class="flex items-center justify-between">
              <h3 class="text-base font-semibold text-red-600 dark:text-red-400">Confirm Deletion</h3>
              <UButton color="neutral" variant="ghost" icon="i-heroicons-x-mark-20-solid" class="-my-1" @click="isDeleteModalOpen = false" />
            </div>
          </template>

          <p class="text-sm text-gray-600 dark:text-gray-400">
            Are you sure you want to permanently delete this product? This action cannot be undone.
          </p>

          <template #footer>
            <div class="flex justify-end gap-3">
              <UButton color="neutral" variant="ghost" label="Cancel" @click="isDeleteModalOpen = false" />
              <UButton color="error" label="Yes, Delete it" :loading="isSubmitting" @click="executeDelete" />
            </div>
          </template>
        </UCard>
      </template>
    </UModal>
  </UDashboardPanel>
</template>
