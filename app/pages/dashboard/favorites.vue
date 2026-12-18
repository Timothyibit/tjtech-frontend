<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { resolveAvatarUrl } from '../../utils/resolveAvatarUrl'

definePageMeta({
  layout: 'dashboard'
})

const config = useRuntimeConfig()
const search = ref('')
const { loggedIn } = useUserSession()
const { activeProducts, syncProductsFromApi } = useTjStoreData()
const { wishlistIds, wishlistProducts, wishlistLoading, fetchWishlist, toggleWishlist } = useWishlist()
const { addToCart, isInCart, canAdjustQuantity, openCart } = useCart()

const { data: remoteProducts } = useAsyncData('dashboard-favorites-catalog', async () => {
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

const filteredItems = computed(() => {
  if (!search.value.trim()) return savedItems.value
  const q = search.value.toLowerCase().trim()
  return savedItems.value.filter((p: any) =>
    (p.name || '').toLowerCase().includes(q) ||
    (p.type || '').toLowerCase().includes(q) ||
    (p.description || '').toLowerCase().includes(q)
  )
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
  title: 'Saved Favorites - Customer Dashboard',
  description: 'Manage your saved hardware, courses, and digital suites.'
})
</script>

<template>
  <UDashboardPanel id="favorites" grow>
    <template #header>
      <UDashboardNavbar title="Saved Favorites">
        <template #right>
          <UButton
            label="Browse Store"
            icon="i-lucide-shopping-bag"
            to="/products"
            color="neutral"
            variant="ghost"
            size="sm"
          />
          <UserNotificationsSlideover />
          <UserMenu collapsed />
        </template>
      </UDashboardNavbar>

      <UDashboardToolbar>
        <template #left>
          <UInput
            v-model="search"
            icon="i-lucide-search"
            placeholder="Search saved products..."
            class="w-full sm:w-72"
          />
        </template>
        <template #right>
          <span class="text-xs font-medium text-muted tabular-nums">
            {{ savedItems.length }} {{ savedItems.length === 1 ? 'item' : 'items' }} saved
          </span>
        </template>
      </UDashboardToolbar>
    </template>

    <template #body>
      <div v-if="wishlistLoading && savedItems.length === 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <USkeleton v-for="i in 3" :key="i" class="h-72 rounded-xl" />
      </div>

      <div
        v-else-if="filteredItems.length === 0"
        class="flex flex-col items-center justify-center text-center py-20 px-4 rounded-2xl border border-dashed border-default bg-elevated/20"
      >
        <div class="w-14 h-14 rounded-full bg-rose-500/10 flex items-center justify-center text-rose-500 mb-4">
          <UIcon name="i-lucide-heart" class="w-7 h-7" />
        </div>
        <h3 class="text-lg font-medium text-highlighted">
          {{ savedItems.length === 0 ? 'No saved favorites yet' : 'No matching saved items' }}
        </h3>
        <p class="text-sm text-muted mt-1 max-w-md">
          {{ savedItems.length === 0
            ? 'Tap the heart icon on any store item to save it directly to your Customer Dashboard.'
            : 'Try clearing your search filter to see all saved items.' }}
        </p>
        <UButton
          v-if="savedItems.length === 0"
          to="/products"
          color="primary"
          class="mt-6"
        >
          Explore Store
        </UButton>
        <UButton
          v-else
          color="neutral"
          variant="outline"
          class="mt-6"
          @click="search = ''"
        >
          Clear Search
        </UButton>
      </div>

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl">
        <div
          v-for="product in filteredItems"
          :key="product.id"
          class="group relative flex flex-col overflow-hidden rounded-xl border border-default bg-default shadow-sm"
        >
          <button
            type="button"
            class="absolute end-3 top-3 z-10 rounded-full bg-white/95 dark:bg-gray-900/95 p-2 text-rose-500 shadow-sm hover:scale-105 transition-transform"
            aria-label="Remove from favorites"
            @click="toggleWishlist(product)"
          >
            <UIcon name="i-heroicons-heart-solid" class="w-4 h-4" />
          </button>

          <NuxtLink :to="`/products/${product.slug || product.id}`" class="block aspect-[4/3] bg-elevated/50 overflow-hidden">
            <img
              v-if="getImageUrl(product.image_path)"
              :src="getImageUrl(product.image_path)!"
              :alt="product.name"
              class="w-full h-full object-cover transition duration-500 group-hover:scale-105"
            >
            <div v-else class="w-full h-full flex items-center justify-center text-muted">
              <UIcon :name="product.type === 'hardware' ? 'i-lucide-cpu' : 'i-lucide-layers'" class="w-10 h-10" />
            </div>
          </NuxtLink>

          <div class="p-5 flex-1 flex flex-col justify-between gap-4">
            <div>
              <p class="text-xs uppercase tracking-wider text-muted">
                {{ (product.type || 'digital').replace('_', ' ') }}
              </p>
              <NuxtLink
                :to="`/products/${product.slug || product.id}`"
                class="block mt-1 font-semibold text-highlighted hover:text-primary transition-colors line-clamp-1"
              >
                {{ product.name }}
              </NuxtLink>
              <p class="mt-1 font-bold text-highlighted tabular-nums">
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
    </template>
  </UDashboardPanel>
</template>
