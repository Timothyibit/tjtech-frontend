<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { resolveAvatarUrl } from '../../utils/resolveAvatarUrl'

const config = useRuntimeConfig()
const {
  addToCart,
  isInCart,
  getItemQuantity,
  canAdjustQuantity,
  openCart,
  cartNotice,
  dismissCartNotice,
  cartTotal,
  cartCount
} = useCart()
const { activeProducts, syncProductsFromApi } = useTjStoreData()
const { isWishlisted, toggleWishlist, fetchWishlist } = useWishlist()
const { loggedIn } = useUserSession()

const { data: remoteProducts, pending } = useAsyncData('public-products', async () => {
  try {
    const res = await $fetch<{ data?: unknown }>('/api/snapshot/products')
    return res?.data ?? null
  } catch {
    return null
  }
}, {
  getCachedData: (key, nuxtApp) => nuxtApp.payload.data[key] ?? nuxtApp.static.data[key]
})

watch(remoteProducts, (val) => {
  if (val) syncProductsFromApi(val)
}, { immediate: true })

onMounted(() => {
  if (loggedIn.value) fetchWishlist()
})

const products = computed(() => activeProducts.value)

useSeoMeta({
  title: 'Products & Courses - TJ Tech',
  description: 'Explore our digital skills courses, HR training modules, and hardware solutions.'
})

const formatPrice = (price: number | string, currency?: string) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD'
  }).format(Number(price || 0))
}

const handleAddOrIncrement = (product: any) => {
  if (isInCart(product.id) && !canAdjustQuantity(product)) {
    openCart()
    return
  }
  addToCart(product, 1, { showNotice: true })
}

const handleBuyNow = (product: any) => {
  if (!isInCart(product.id)) {
    addToCart(product, 1, { openDrawer: true, showNotice: false })
  } else {
    openCart()
  }
}

const getImageUrl = (path: string | null) => {
  return resolveAvatarUrl(path, config.public.apiBaseUrl) || null
}
</script>

<template>
  <UContainer class="pb-16">
    <UPageHeader
      title="Store"
      description="Explore practical courses, digital tools, and hardware built to help you work faster."
      class="py-[50px]"
    />

    <!-- Live Quantity / Cart Popup Banner -->
    <div
      v-if="cartNotice?.open"
      class="mb-8 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/90 dark:bg-emerald-950/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
    >
      <div class="flex items-start sm:items-center gap-3">
        <div class="p-2 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shrink-0">
          <UIcon name="i-lucide-check-circle-2" class="w-5 h-5" />
        </div>
        <div class="text-sm">
          <p class="font-semibold text-gray-900 dark:text-white">
            {{ cartNotice.blockedQuantity
              ? `${cartNotice.name} — Single license already in cart`
              : cartNotice.isIncrement
                ? `${cartNotice.name} quantity updated to ${cartNotice.quantity}`
                : `${cartNotice.name} added to your cart` }}
          </p>
          <p class="text-xs text-gray-600 dark:text-gray-300 mt-0.5 tabular-nums">
            Item subtotal: {{ formatPrice(cartNotice.lineTotal, cartNotice.currency) }} &middot;
            Cart total ({{ cartCount }} items): {{ formatPrice(cartTotal, cartNotice.currency) }}
          </p>
        </div>
      </div>

      <div class="flex items-center gap-2 shrink-0">
        <UButton size="xs" color="primary" label="View Cart" @click="openCart" />
        <UButton size="xs" color="neutral" variant="outline" to="/checkout" label="Checkout" />
        <UButton size="xs" color="neutral" variant="ghost" icon="i-lucide-x" @click="dismissCartNotice" />
      </div>
    </div>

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
          class="group relative flex flex-col overflow-hidden rounded-xl border border-gray-200/80 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all"
        >
          <!-- Wishlist Toggle Button -->
          <button
            type="button"
            class="absolute end-3 top-3 z-10 rounded-full bg-white/95 dark:bg-gray-900/95 p-2 shadow-sm transition hover:scale-105"
            :class="isWishlisted(product.id) ? 'text-rose-500' : 'text-gray-600 dark:text-gray-300 hover:text-rose-500'"
            :aria-label="isWishlisted(product.id) ? 'Remove from favorites' : 'Save to favorites'"
            @click.prevent.stop="toggleWishlist(product)"
          >
            <UIcon
              :name="isWishlisted(product.id) ? 'i-heroicons-heart-solid' : 'i-heroicons-heart'"
              class="w-4 h-4"
            />
          </button>

          <div class="aspect-[4/3] w-full overflow-hidden bg-gray-100 dark:bg-gray-800/70">
            <img
              v-if="getImageUrl(product.image_path)"
              :src="getImageUrl(product.image_path)!"
              :alt="product.name"
              class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            >
            <div v-else class="w-full h-full flex flex-col items-center justify-center text-gray-400 gap-2">
              <UIcon :name="product.type === 'hardware' ? 'i-lucide-cpu' : 'i-lucide-layers'" class="w-10 h-10" />
              <span class="text-xs uppercase tracking-wider">{{ (product.type || 'digital').replace('_', ' ') }}</span>
            </div>
          </div>

          <div class="relative flex-1 flex flex-col justify-between border-t border-gray-100 dark:border-gray-800 p-6">
            <div>
              <div class="flex items-center justify-between text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400">
                <span>{{ (product.type || 'digital').replace('_', ' ') }}</span>
                <span v-if="product.reviews_count > 0" class="flex items-center gap-1 font-medium text-gray-700 dark:text-gray-300">
                  <UIcon name="i-heroicons-star-solid" class="w-3.5 h-3.5 text-amber-400" />
                  {{ product.average_rating }} ({{ product.reviews_count }})
                </span>
              </div>

              <h3 class="mt-2 text-base font-semibold text-gray-900 dark:text-white line-clamp-1">
                {{ product.name }}
              </h3>

              <p class="mt-1.5 line-clamp-2 text-sm text-gray-600 dark:text-gray-400">
                {{ product.description }}
              </p>

              <p class="mt-3 text-base font-bold tabular-nums text-gray-900 dark:text-white">
                {{ formatPrice(product.price, product.currency) }}
              </p>
            </div>

            <div class="mt-5 flex gap-3">
              <button
                v-if="isInCart(product.id) && !canAdjustQuantity(product)"
                type="button"
                class="flex-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-4 py-2.5 text-sm font-medium text-emerald-700 dark:text-emerald-400 transition hover:bg-emerald-500/20"
                @click.prevent.stop="openCart"
              >
                In Cart &check;
              </button>

              <button
                v-else
                type="button"
                class="flex-1 rounded-lg bg-gray-100 dark:bg-gray-800 px-4 py-2.5 text-sm font-medium text-gray-900 dark:text-white transition hover:bg-gray-200 dark:hover:bg-gray-700"
                @click.prevent.stop="handleAddOrIncrement(product)"
              >
                {{ isInCart(product.id) ? `Add (+1) · Qty ${getItemQuantity(product.id)}` : 'Add to Cart' }}
              </button>

              <button
                type="button"
                class="flex-1 rounded-lg bg-gray-900 dark:bg-primary-600 px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
                @click.prevent.stop="handleBuyNow(product)"
              >
                Buy Now
              </button>
            </div>
          </div>
        </NuxtLink>
      </div>
    </UPageBody>
  </UContainer>
</template>