<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { resolveAvatarUrl } from '../utils/resolveAvatarUrl'

const config = useRuntimeConfig()
const { loggedIn } = useUserSession()
const { activeProducts, syncProductsFromApi } = useTjStoreData()
const { wishlistIds, wishlistProducts, fetchWishlist, toggleWishlist, wishlistLoading } = useWishlist()
const { addToCart, isInCart, canAdjustQuantity, openCart } = useCart()

const { data: remoteProducts } = useAsyncData('wishlist-catalog-sync', async () => {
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
  if (loggedIn.value) {
    fetchWishlist()
  }
})

const savedItems = computed(() => {
  if (wishlistProducts.value.length > 0 && loggedIn.value) {
    return wishlistProducts.value
  }
  const byId = activeProducts.value.filter((p: any) => wishlistIds.value.includes(Number(p.id)))
  if (byId.length > 0) return byId
  return wishlistProducts.value
})

const formatPrice = (price: number | string, currency?: string) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'NGN'
  }).format(Number(price || 0))
}

const getImageUrl = (path: string | null | undefined) => {
  return resolveAvatarUrl(path, config.public.apiBaseUrl) || null
}

useSeoMeta({
  title: 'Saved Favorites - TJ Tech',
  description: 'Review your saved products, hardware, and digital solutions.'
})
</script>

<template>
  <UContainer class="py-10 sm:py-14">
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-6 mb-8">
      <div>
        <p class="text-xs uppercase tracking-widest font-semibold text-primary">
          Saved Items
        </p>
        <h1 class="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mt-1">
          Your Wishlist
        </h1>
        <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">
          {{ savedItems.length }} {{ savedItems.length === 1 ? 'item' : 'items' }} saved for later.
        </p>
      </div>
      <div class="flex items-center gap-3">
        <UButton
          v-if="!loggedIn"
          to="/login?redirect=/wishlist"
          color="neutral"
          variant="outline"
          size="sm"
          label="Sign in to sync across devices"
        />
        <UButton
          to="/products"
          color="primary"
          variant="soft"
          size="sm"
          icon="i-lucide-arrow-left"
          label="Back to Store"
        />
      </div>
    </div>

    <div v-if="wishlistLoading && savedItems.length === 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      <USkeleton v-for="i in 3" :key="i" class="h-72 rounded-xl" />
    </div>

    <div
      v-else-if="savedItems.length === 0"
      class="flex flex-col items-center justify-center text-center py-20 px-4 rounded-2xl border border-dashed border-gray-300 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/40"
    >
      <div class="w-14 h-14 rounded-full bg-rose-500/10 flex items-center justify-center text-rose-500 mb-4">
        <UIcon name="i-lucide-heart" class="w-7 h-7" />
      </div>
      <h2 class="text-lg font-semibold text-gray-900 dark:text-white">
        No saved items yet
      </h2>
      <p class="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-md">
        Tap the heart icon on any product in the store to save hardware or digital suites here.
      </p>
      <UButton to="/products" color="primary" class="mt-6">
        Explore Store
      </UButton>
    </div>

    <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="product in savedItems"
        :key="product.id"
        class="group relative flex flex-col overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm"
      >
        <button
          type="button"
          class="absolute end-3 top-3 z-10 rounded-full bg-white/95 dark:bg-gray-900/95 p-2 text-rose-500 shadow-sm hover:scale-105 transition-transform"
          aria-label="Remove from wishlist"
          @click="toggleWishlist(product)"
        >
          <UIcon name="i-heroicons-heart-solid" class="w-4 h-4" />
        </button>

        <NuxtLink :to="`/products/${product.slug || product.id}`" class="block aspect-[4/3] bg-gray-50 dark:bg-gray-800/60 overflow-hidden">
          <img
            v-if="getImageUrl(product.image_path)"
            :src="getImageUrl(product.image_path)!"
            :alt="product.name"
            class="w-full h-full object-cover transition duration-500 group-hover:scale-105"
          >
          <div v-else class="w-full h-full flex items-center justify-center text-gray-400">
            <UIcon :name="product.type === 'hardware' ? 'i-lucide-cpu' : 'i-lucide-layers'" class="w-10 h-10" />
          </div>
        </NuxtLink>

        <div class="p-5 flex-1 flex flex-col justify-between gap-4">
          <div>
            <p class="text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400">
              {{ (product.type || 'digital').replace('_', ' ') }}
            </p>
            <NuxtLink
              :to="`/products/${product.slug || product.id}`"
              class="block mt-1 font-semibold text-gray-900 dark:text-white hover:text-primary transition-colors line-clamp-1"
            >
              {{ product.name }}
            </NuxtLink>
            <p class="mt-1 font-bold text-gray-900 dark:text-white tabular-nums">
              {{ formatPrice(product.price, product.currency) }}
            </p>
          </div>

          <div class="flex gap-2">
            <UButton
              v-if="!isInCart(product.id) || canAdjustQuantity(product)"
              color="primary"
              class="flex-1 justify-center"
              icon="i-lucide-shopping-bag"
              @click="addToCart(product, 1)"
            >
              {{ isInCart(product.id) ? 'Add Another' : 'Move to Cart' }}
            </UButton>
            <UButton
              v-else
              color="neutral"
              variant="soft"
              class="flex-1 justify-center"
              icon="i-lucide-shopping-bag"
              @click="openCart"
            >
              View in Cart
            </UButton>
          </div>
        </div>
      </div>
    </div>
  </UContainer>
</template>
