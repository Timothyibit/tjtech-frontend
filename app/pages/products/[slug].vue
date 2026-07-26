<script setup lang="ts">
import { ref, computed, watch } from 'vue'

const route = useRoute()
const config = useRuntimeConfig()
const { addToCart, removeFromCart, isInCart, toggleCart } = useCart()

const { data: product, pending, error } = await useAsyncData(`product-${route.params.slug}`, () =>
  $fetch(`${config.public.apiBaseUrl}/v1/products/${route.params.slug}`)
)

useSeoMeta({
  title: computed(() => product.value ? `${product.value.name} - TJ Tech` : 'Loading...'),
  description: computed(() => product.value?.description || 'View product details.')
})

const formatPrice = (price: number | string) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: product.value?.currency || 'USD'
  }).format(Number(price))
}

const getImageUrl = (path: string | null) => {
  if (!path) return 'https://images.unsplash.com/photo-1628202926206-c63a34b1618f?auto=format&fit=crop&q=80&w=1160'
  if (path.startsWith('http')) return path
  return `${config.public.apiBaseUrl}/storage/${path}`
}

const thumbnails = computed(() => {
  if (!product.value) return []
  const mainImg = getImageUrl(product.value.image_path)
  
  return [
    { id: 'view-1', src: mainImg, alt: `${product.value.name} - View 1`, label: 'Primary view' },
    { id: 'view-2', src: mainImg, alt: `${product.value.name} - View 2`, label: 'Secondary view' },
  ]
})

const activeImage = ref<any>(null)

watch(thumbnails, (newThumbs) => {
  if (newThumbs.length > 0 && !activeImage.value) {
    activeImage.value = newThumbs[0]
  }
}, { immediate: true })

const openAccordion = ref("detail-1")

const handleBuyNow = () => {
  if (!isInCart(product.value.id)) {
    addToCart(product.value)
  }
  toggleCart()
}
</script>

<template>
  <div v-if="pending" class="min-h-screen flex items-center justify-center">
    <UIcon name="i-heroicons-arrow-path" class="w-12 h-12 text-primary animate-spin" />
  </div>

  <div v-else-if="error || !product" class="min-h-screen flex items-center justify-center text-center">
    <div>
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Product Not Found</h1>
      <p class="text-gray-500 mt-2">The item you are looking for does not exist or has been removed.</p>
      <UButton to="/products" class="mt-4">Back to Store</UButton>
    </div>
  </div>

  <section v-else class="px-4 md:px-8 mt-6 mb-24" aria-label="Product detail">
    <div class="max-w-xl mx-auto lg:max-w-7xl">
      
      <NuxtLink to="/products" class="inline-flex items-center text-sm text-gray-500 hover:text-primary mb-8 transition-colors">
        <UIcon name="i-heroicons-arrow-left" class="w-4 h-4 mr-1" />
        Back to all products
      </NuxtLink>

      <div class="grid items-start gap-8 lg:grid-cols-2 sm:gap-12 lg:gap-12">

        <!-- ── IMAGE GALLERY ── -->
        <div class="w-full lg:sticky lg:top-24">
          <div class="flex flex-row gap-4">
            
            <div class="flex flex-col gap-3 w-16 md:w-20 shrink-0 overflow-y-auto min-h-0" role="listbox" aria-label="Product image thumbnails">
              <button
                v-for="thumb in thumbnails"
                :key="thumb.id"
                type="button"
                role="option"
                :aria-selected="activeImage?.id === thumb.id"
                @click="activeImage = thumb"
                :aria-label="thumb.label"
                class="thumb-btn aspect-square w-full cursor-pointer rounded-md border-2 p-1 overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-all bg-white dark:bg-gray-800"
                :class="activeImage?.id === thumb.id ? 'border-primary' : 'border-transparent hover:border-gray-300 dark:hover:border-gray-600'"
              >
                <img :src="thumb.src" alt="" aria-hidden="true" class="w-full h-full object-contain" />
              </button>
            </div>
            
            <div class="flex-1 min-w-0 bg-white dark:bg-gray-800/50 rounded-xl overflow-hidden border border-gray-100 dark:border-gray-800 p-4 flex items-center justify-center">
              <img v-if="activeImage" :src="activeImage.src" :alt="activeImage.alt" class="w-full max-h-[400px] md:max-h-[500px] object-contain" />
            </div>
          </div>
        </div>

        <!-- ── PRODUCT INFO ── -->
        <div class="w-full">
          <div>
            <div class="flex items-center gap-2 mb-3">
              <UBadge :color="product.type === 'hardware' ? 'orange' : 'blue'" variant="subtle" class="capitalize">
                {{ product.type.replace('_', ' ') }}
              </UBadge>
              <UBadge v-if="product.is_active" color="green" variant="soft">In Stock</UBadge>
            </div>

            <h1 class="text-2xl font-bold text-gray-900 md:text-3xl dark:text-white">{{ product.name }}</h1>
            <p class="text-gray-600 mt-4 text-base leading-relaxed dark:text-gray-400">{{ product.description }}</p>

            <div class="flex items-center flex-wrap gap-4 mt-6">
              <p class="text-gray-900 font-bold text-3xl md:text-4xl dark:text-white">
                {{ formatPrice(product.price) }}
              </p>
            </div>
          </div>

          <hr class="my-8 border-gray-200 dark:border-gray-800" />

          <div>
            <div class="flex flex-col sm:flex-row gap-4">
              <button 
                v-if="isInCart(product.id)"
                type="button" 
                @click="removeFromCart(product.id)"
                class="flex-1 px-6 py-3.5 text-green-700 dark:text-green-400 text-sm font-semibold rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 transition-colors hover:bg-red-50 hover:text-red-600 hover:border-red-200"
              >
                Added to Cart ✓
              </button>
              
              <button 
                v-else
                type="button" 
                @click="() => { addToCart(product); toggleCart(); }"
                class="flex-1 px-6 py-3.5 text-gray-900 dark:text-white text-sm font-semibold rounded-lg bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Add to Cart
              </button>

              <button 
                type="button" 
                @click="handleBuyNow"
                class="flex-1 px-6 py-3.5 text-white text-sm font-semibold rounded-lg bg-primary hover:bg-primary/90 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary shadow-sm"
              >
                Buy Now
              </button>
            </div>
          </div>

          <hr class="my-8 border-gray-200 dark:border-gray-800" />

          <div v-if="product.type === 'hardware'" class="mb-8">
            <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Check Delivery Estimate</h2>
            <p class="text-gray-600 text-sm mt-2 dark:text-gray-400">Enter your state or zip code to check shipping times.</p>
            <div class="max-w-sm mt-4 flex flex-col gap-3 sm:flex-row">
              <UInput placeholder="Enter location..." class="w-full" />
              <UButton color="black" class="justify-center">Check</UButton>
            </div>
            <hr class="my-8 border-gray-200 dark:border-gray-800" />
          </div>

          <div class="space-y-4">
            
            <div class="border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden">
              <button
                type="button"
                @click="openAccordion = openAccordion === 'detail-1' ? null : 'detail-1'"
                class="w-full px-5 py-4 text-sm font-semibold text-gray-900 dark:text-white flex items-center justify-between bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <span>Product Specifications</span>
                <UIcon name="i-heroicons-chevron-down" class="w-5 h-5 transition-transform duration-300" :class="openAccordion === 'detail-1' ? 'rotate-180' : ''" />
              </button>
              <div 
                class="grid transition-all duration-300 ease-in-out bg-white dark:bg-gray-900"
                :style="{ gridTemplateRows: openAccordion === 'detail-1' ? '1fr' : '0fr' }"
              >
                <div class="overflow-hidden">
                  <div class="p-5 text-sm text-gray-600 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800 leading-relaxed">
                    {{ product.description }}
                    <br><br>
                    <span v-if="product.type === 'digital'">Access this course immediately via your customer dashboard after purchase.</span>
                    <span v-else-if="product.type === 'hardware'">Includes standard 1-year manufacturer warranty.</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden">
              <button
                type="button"
                @click="openAccordion = openAccordion === 'detail-2' ? null : 'detail-2'"
                class="w-full px-5 py-4 text-sm font-semibold text-gray-900 dark:text-white flex items-center justify-between bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <span>Return & Refund Policy</span>
                <UIcon name="i-heroicons-chevron-down" class="w-5 h-5 transition-transform duration-300" :class="openAccordion === 'detail-2' ? 'rotate-180' : ''" />
              </button>
              <div 
                class="grid transition-all duration-300 ease-in-out bg-white dark:bg-gray-900"
                :style="{ gridTemplateRows: openAccordion === 'detail-2' ? '1fr' : '0fr' }"
              >
                <div class="overflow-hidden">
                  <div class="p-5 text-sm text-gray-600 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800 leading-relaxed">
                    Digital courses and HR training modules are non-refundable once accessed. Hardware purchases can be returned within 14 days of delivery if unopened and in original packaging.
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  </section> 

  <CartSlideover />

</template>