<script setup lang="ts">
import { onMounted } from 'vue'

const config = useRuntimeConfig()
const { addToCart, removeFromCart, isInCart, toggleCart } = useCart() 
const { activeProducts, syncProductsFromApi, ensureBackendProductsSynced } = useTjStoreData()

const { data: remoteProducts, pending } = useAsyncData('public-products', async () => {
  try {
    return await $fetch(`${config.public.apiBaseUrl}/v1/products`)
  } catch {
    return null
  }
}, { server: false, lazy: true })

watch(remoteProducts, (val) => {
  if (val) syncProductsFromApi(val)
}, { immediate: true })

onMounted(() => {
  ensureBackendProductsSynced(config.public.apiBaseUrl)
})

const products = computed(() => activeProducts.value)

useSeoMeta({
  title: 'Products & Courses - TJ Tech',
  description: 'Explore our digital skills courses, HR training modules, and hardware solutions.'
})

const formatPrice = (price: number | string, currency: string) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD'
  }).format(Number(price))
}

const handleBuyNow = (product: any) => {
  if (!isInCart(product.id)) {
    addToCart(product)
  }
  toggleCart() 
}

// FIXED: Checks if the image is already a full Cloudflare URL before prepending local storage
const getImageUrl = (path: string | null) => {
  if (!path) return 'https://images.unsplash.com/photo-1628202926206-c63a34b1618f?auto=format&fit=crop&q=80&w=1160'
  if (path.startsWith('http') || path.startsWith('/')) return path
  return `${config.public.apiBaseUrl}/storage/${path}` 
}
</script>

<template>
  <UContainer>
    <UPageHeader 
      title="Store" 
      description="Level up your skills or upgrade your business infrastructure." 
      class="py-[50px]" 
    />

    <UPageBody>
      <div v-if="pending && (!products || products.length === 0)" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <USkeleton v-for="i in 3" :key="i" class="h-80 w-full rounded-xl" />
      </div>

      <div v-else-if="!products || products.length === 0" class="text-center py-12 text-gray-500">
        New products are launching soon. Check back later!
      </div>

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        <NuxtLink 
          v-for="product in products" 
          :key="product.id" 
          :to="`/products/${product.slug || product.id}`" 
          class="group relative block overflow-hidden rounded-lg shadow-sm hover:shadow-md transition-shadow"
        >
          <!-- Wishlist Button -->
          <button class="absolute end-4 top-4 z-10 rounded-full bg-white p-1.5 text-gray-900 transition hover:text-gray-900/75" @click.prevent>
            <span class="sr-only">Wishlist</span>
            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
            </svg>
          </button>

          <!-- Adjusted Image Height -->
          <img
            :src="getImageUrl(product.image_path)"
            :alt="product.name"
            class="h-48 w-full object-cover transition duration-500 group-hover:scale-105 sm:h-56 bg-gray-100"
          />

          <div class="relative border-t border-gray-100 bg-white dark:bg-gray-900 p-6">
            <p class="text-gray-900 dark:text-white font-semibold">
              {{ formatPrice(product.price, product.currency) }}
            </p>

            <h3 class="mt-1.5 text-lg font-medium text-gray-900 dark:text-white line-clamp-1">
              {{ product.name }}
            </h3>

            <p class="mt-1.5 line-clamp-2 text-sm text-gray-600 dark:text-gray-400">
              {{ product.description }}
            </p>

            <form @submit.prevent class="mt-4 flex gap-4">
              
              <!-- TOGGLEABLE CART BUTTON -->
              <button
                v-if="isInCart(product.id)"
                type="button"
                @click.prevent="removeFromCart(product.id)"
                class="block w-full rounded-sm bg-green-500/10 px-4 py-3 text-sm font-medium text-green-600 transition hover:bg-red-500/10 hover:text-red-600"
              >
                Added ✓
              </button>
              
              <button
                v-else
                type="button"
                @click.prevent="addToCart(product)"
                class="block w-full rounded-sm bg-gray-100 dark:bg-gray-800 px-4 py-3 text-sm font-medium text-gray-900 dark:text-white transition hover:scale-105"
              >
                Add to Cart
              </button>

              <button
                type="button"
                @click.prevent="handleBuyNow(product)"
                class="block w-full rounded-sm bg-gray-900 dark:bg-primary-600 px-4 py-3 text-sm font-medium text-white transition hover:scale-105"
              >
                Buy Now
              </button>
            </form>
          </div>
        </NuxtLink>
      </div>
    </UPageBody>
  </UContainer>
</template>