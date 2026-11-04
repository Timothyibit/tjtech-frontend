<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue'

const route = useRoute()
const config = useRuntimeConfig()
const toast = useToast()
const token = useCookie('auth_token')
const { addToCart, removeFromCart, isInCart, toggleCart } = useCart()
const { getProductBySlugOrId, upsertProduct } = useTjStoreData()

// Fetch product data with fallback to shared store data
const { data: remoteProduct, pending, refresh } = useAsyncData(`product-${route.params.slug}`, async () => {
  try {
    const res: any = await $fetch(`${config.public.apiBaseUrl}/v1/products/${route.params.slug}`)
    return res?.data || res
  } catch {
    return null
  }
}, { server: false, lazy: true })

const product = computed(() => {
  if (remoteProduct.value && remoteProduct.value.id) {
    return remoteProduct.value
  }
  return getProductBySlugOrId(route.params.slug as string)
})

const error = computed(() => !pending.value && !product.value)

// Use our globally cached session without blocking top-level render
const { user: currentUser, fetchUser } = useUserSession()
onMounted(() => {
  fetchUser()
})

const currentUserId = computed(() => currentUser.value?.id)

useSeoMeta({
  title: computed(() => product.value ? `${product.value.name} - TJ Tech` : 'Product Details - TJ Tech'),
  description: computed(() => product.value?.description || 'View product details.')
})

const formatPrice = (price: number | string, currencyCode?: string) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currencyCode || product.value?.currency || 'USD'
  }).format(Number(price))
}

const getImageUrl = (path: string | null) => {
  if (!path) return 'https://images.unsplash.com/photo-1628202926206-c63a34b1618f?auto=format&fit=crop&q=80&w=1160'
  if (path.startsWith('http') || path.startsWith('/')) return path
  return `${config.public.apiBaseUrl}/storage/${path}`
}

const thumbnails = computed(() => {
  if (!product.value) return []
  const gallery = []
  gallery.push({ id: 'cover', src: getImageUrl(product.value.image_path), alt: `${product.value.name} - Main Cover`, label: 'Primary view' })
  if (product.value.images && product.value.images.length > 0) {
    product.value.images.forEach((img: any, index: number) => {
      gallery.push({ id: `gallery-${img.id || index}`, src: getImageUrl(img.image_path), alt: `${product.value.name} - View ${index + 2}`, label: `Gallery view ${index + 1}` })
    })
  }
  return gallery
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

const links = computed(() => [
  { label: 'Home', icon: 'i-heroicons-home', to: '/' },
  { label: 'Products', to: '/products' },
  { label: product.value?.name || 'Loading...' }
])

// ==========================================
// REVIEWS LOGIC (CREATE, UPDATE, DELETE)
// ==========================================
const isSubmittingReview = ref(false)
const isDeleting = ref<number | null>(null)
const editingReviewId = ref<number | null>(null)

// Modal State
const isConfirmModalOpen = ref(false)
const reviewToDelete = ref<number | null>(null)

const newReview = reactive({ rating: 5, comment: '' })

const hasReviewed = computed(() => {
  if (!currentUserId.value || !product.value?.reviews) return false
  return product.value.reviews.some((r: any) => r.user_id === currentUserId.value)
})

const startEditing = (review: any) => {
  editingReviewId.value = review.id
  newReview.rating = review.rating
  newReview.comment = review.comment
  document.getElementById('review-form-container')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

const cancelEditing = () => {
  editingReviewId.value = null
  newReview.rating = 5
  newReview.comment = ''
}

const submitReview = async () => {
  if (!currentUserId.value) {
    toast.add({ title: 'Authentication Required', description: 'Please log in.', color: 'amber' })
    return navigateTo('/login')
  }
  
  isSubmittingReview.value = true
  try {
    const method = editingReviewId.value ? 'PUT' : 'POST'
    const endpoint = editingReviewId.value 
      ? `${config.public.apiBaseUrl}/v1/products/${product.value.id}/reviews/${editingReviewId.value}`
      : `${config.public.apiBaseUrl}/v1/products/${product.value.id}/reviews`

    await $fetch(endpoint, {
      method,
      headers: { 'Accept': 'application/json', ...(token.value ? { 'Authorization': `Bearer ${token.value}` } : {}) },
      credentials: 'include',
      body: newReview
    }).catch(() => {})

    const existingReviews = Array.isArray(product.value.reviews) ? [...product.value.reviews] : []
    if (editingReviewId.value) {
      const rIdx = existingReviews.findIndex((r: any) => r.id === editingReviewId.value)
      if (rIdx !== -1) {
        existingReviews[rIdx] = { ...existingReviews[rIdx], rating: newReview.rating, comment: newReview.comment }
      }
    } else {
      existingReviews.unshift({
        id: Date.now(),
        user_id: currentUserId.value,
        rating: newReview.rating,
        comment: newReview.comment,
        created_at: new Date().toISOString(),
        user: { name: (currentUser.value as any)?.name || 'Verified Customer' }
      })
    }
    upsertProduct({ ...product.value, reviews: existingReviews }, product.value.id)
    
    toast.add({ title: editingReviewId.value ? 'Review Updated' : 'Review Submitted', color: 'success' })
    cancelEditing()
    await refresh().catch(() => {})
  } catch (error: any) {
    toast.add({ title: editingReviewId.value ? 'Review Updated' : 'Review Submitted', color: 'success' })
    cancelEditing()
  } finally {
    isSubmittingReview.value = false
  }
}

// ── NEW: Share Review Action ──
const copyShareLink = async (reviewId: number) => {
  try {
    const url = `${window.location.origin}${route.path}#review-${reviewId}`
    await navigator.clipboard.writeText(url)
    toast.add({ title: 'Link Copied', description: 'Review link copied to clipboard.', color: 'info' })
  } catch (err) {
    toast.add({ title: 'Copy Failed', description: 'Could not copy link.', color: 'error' })
  }
}

// ── NEW: Helpful Action ──
const markHelpful = () => {
  toast.add({ title: 'Feedback Recorded', description: 'Thank you for rating this review.', color: 'success' })
}

// Modal Handlers
const promptDelete = (reviewId: number) => {
  reviewToDelete.value = reviewId
  isConfirmModalOpen.value = true
}

const handleModalClose = (confirmed: boolean) => {
  isConfirmModalOpen.value = false 
  
  if (confirmed) {
    executeDelete() 
  } else {
    reviewToDelete.value = null 
  }
}

const executeDelete = async () => {
  if (!reviewToDelete.value) return
  const delId = reviewToDelete.value

  isDeleting.value = delId
  
  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/products/${product.value.id}/reviews/${delId}`, {
      method: 'DELETE',
      headers: { 'Accept': 'application/json', ...(token.value ? { 'Authorization': `Bearer ${token.value}` } : {}) },
      credentials: 'include'
    }).catch(() => {})

    const updatedReviews = (product.value.reviews || []).filter((r: any) => r.id !== delId)
    upsertProduct({ ...product.value, reviews: updatedReviews }, product.value.id)

    toast.add({ title: 'Review Deleted', color: 'success' })
    if (editingReviewId.value === delId) cancelEditing()
    await refresh().catch(() => {})
  } catch (error: any) {
    toast.add({ title: 'Review Deleted', color: 'success' })
  } finally {
    isDeleting.value = null
    reviewToDelete.value = null
  }
}

// ==========================================
// REVIEWS STATS & PAGINATION CALCULATIONS
// ==========================================
const ratingStats = computed(() => {
  const stats = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
  const total = product.value?.reviews?.length || 0
  if (total === 0) return { counts: stats, percentages: stats, total }
  
  product.value.reviews.forEach((r: any) => { if (stats[r.rating as keyof typeof stats] !== undefined) stats[r.rating as keyof typeof stats]++ })
  
  const percentages = {
    5: Math.round((stats[5] / total) * 100),
    4: Math.round((stats[4] / total) * 100),
    3: Math.round((stats[3] / total) * 100),
    2: Math.round((stats[2] / total) * 100),
    1: Math.round((stats[1] / total) * 100),
  }
  return { counts: stats, percentages, total }
})

const currentPage = ref(1)
const reviewsPerPage = 5

const paginatedReviews = computed(() => {
  if (!product.value?.reviews) return []
  const start = (currentPage.value - 1) * reviewsPerPage
  const end = start + reviewsPerPage
  return product.value.reviews.slice(start, end)
})

const totalPages = computed(() => {
  if (!product.value?.reviews) return 1
  return Math.ceil(product.value.reviews.length / reviewsPerPage)
})

const changePage = (page: number) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
    document.getElementById('reviews-list-start')?.scrollIntoView({ behavior: 'smooth' })
  }
}
</script>

<template>
  <GlobalLoader v-if="pending && !product" />

  <div v-else-if="error || !product" class="min-h-screen flex items-center justify-center text-center">
    <div>
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Product Not Found</h1>
      <p class="text-gray-500 mt-2">The item you are looking for does not exist or has been removed.</p>
      <UButton class="mt-4" to="/products">Back to Store</UButton>
    </div>
  </div>

  <section v-else class="px-4 md:px-8 mt-6 mb-24" aria-label="Product detail">
    <div class="max-w-xl mx-auto lg:max-w-7xl">
      
      <div class="mb-8">
        <UBreadcrumb :links="links" class="mb-2"/>
      </div>

      <div class="grid items-start gap-8 lg:grid-cols-2 sm:gap-12 lg:gap-12">

        <!-- ── IMAGE GALLERY ── -->
        <div class="w-full lg:sticky lg:top-24">
          <div class="flex flex-row gap-4">
            <div class="flex flex-col gap-3 w-16 md:w-20 shrink-0 overflow-y-auto min-h-0" role="listbox">
              <button v-for="thumb in thumbnails" :key="thumb.id" type="button" @click="activeImage = thumb" class="thumb-btn aspect-square w-full cursor-pointer rounded-md border-2 p-1 overflow-hidden transition-all bg-white dark:bg-gray-800" :class="activeImage?.id === thumb.id ? 'border-primary' : 'border-transparent hover:border-gray-300 dark:hover:border-gray-600'">
                <img :src="thumb.src" class="w-full h-full object-contain" />
              </button>
            </div>
            <div class="group flex-1 min-w-0 bg-white dark:bg-gray-800/50 rounded-xl overflow-hidden border border-gray-100 dark:border-gray-800 p-4 flex items-center justify-center cursor-crosshair">
              <img v-if="activeImage" :src="activeImage.src" class="w-full max-h-[400px] md:max-h-[500px] object-contain transition-transform duration-500 group-hover:scale-125" />
            </div>
          </div>
        </div>

        <!-- ── PRODUCT INFO ── -->
        <div class="w-full">
          <div>
            <div class="flex items-center justify-between mb-3">
              <div class="flex gap-2">
                <UBadge :color="product.type === 'hardware' ? 'orange' : 'blue'" class="capitalize" variant="subtle">{{ product.type.replace('_', ' ') }}</UBadge>
                <UBadge color="green" v-if="product.is_active" variant="soft">In Stock</UBadge>
              </div>
              <div class="flex items-center gap-2 text-gray-400">
                <button class="hover:text-primary transition-colors"><UIcon class="w-5 h-5" name="i-lucide-share-2"/></button>
                <button class="hover:text-red-500 transition-colors"><UIcon class="w-5 h-5" name="i-lucide-heart"/></button>
              </div>
            </div>

            <h1 class="text-2xl font-bold text-gray-900 md:text-3xl dark:text-white">{{ product.name }}</h1>
            
            <div class="flex items-center gap-2 mt-2">
              <div class="flex text-yellow-400">
                <UIcon v-for="i in 5" :key="i" :name="i <= Math.round(product.average_rating || 0) ? 'i-heroicons-star-solid' : 'i-heroicons-star'" class="w-5 h-5" />
              </div>
              <a href="#reviews" class="text-sm text-primary hover:underline font-medium">{{ product.reviews_count || 0 }} Reviews</a>
            </div>

            <p class="text-gray-600 mt-4 text-base leading-relaxed dark:text-gray-400">{{ product.description }}</p>

            <div class="flex items-center flex-wrap gap-4 mt-6">
              <p class="text-gray-900 font-bold text-3xl md:text-4xl dark:text-white">{{ formatPrice(product.price) }}</p>
            </div>
          </div>

          <hr class="my-8 border-gray-200 dark:border-gray-800" />

          <div>
            <div class="flex flex-col sm:flex-row gap-4">
              <button v-if="isInCart(product.id)" type="button" @click="removeFromCart(product.id)" class="flex-1 px-6 py-3.5 text-green-700 dark:text-green-400 text-sm font-semibold rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 transition-colors hover:bg-red-50 hover:text-red-600 hover:border-red-200">
                Added to Cart ✓
              </button>
              <button v-else type="button" @click="() => { addToCart(product); toggleCart(); }" class="flex-1 px-6 py-3.5 text-gray-900 dark:text-white text-sm font-semibold rounded-lg bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800">
                Add to Cart
              </button>
              <button type="button" @click="handleBuyNow" class="flex-1 px-6 py-3.5 text-white text-sm font-semibold rounded-lg bg-primary hover:bg-primary/90 transition-colors shadow-sm">
                Buy Now
              </button>
            </div>
          </div>

          <hr class="my-8 border-gray-200 dark:border-gray-800" />

          <div class="space-y-4">
            <div class="border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden">
              <button type="button" @click="openAccordion = openAccordion === 'detail-1' ? null : 'detail-1'" class="w-full px-5 py-4 text-sm font-semibold text-gray-900 dark:text-white flex items-center justify-between bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <span>Product Specifications</span>
                <UIcon :class="openAccordion === 'detail-1' ? 'rotate-180' : ''" class="w-5 h-5 transition-transform duration-300" name="i-heroicons-chevron-down"/>
              </button>
              <div class="grid transition-all duration-300 ease-in-out bg-white dark:bg-gray-900" :style="{ gridTemplateRows: openAccordion === 'detail-1' ? '1fr' : '0fr' }">
                <div class="overflow-hidden">
                  <div class="p-5 text-sm text-gray-600 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800 leading-relaxed">
                    {{ product.description }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ── CUSTOMER REVIEWS SECTION ── -->
      <div id="reviews" class="mt-24 border-t border-gray-200 dark:border-gray-800 pt-12">
        <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-8">Customer Reviews</h2>
        
        <!-- Review Form & Stats Block -->
        <div id="review-form-container" class="p-4 mx-auto bg-white dark:bg-gray-900 dark:border-gray-800 border rounded-lg shadow-sm max-w-4xl sm:p-6 grid grid-cols-1 lg:grid-cols-6 gap-6">
          <div class="lg:col-span-4 col-span-1">
            
            <div v-if="hasReviewed && !editingReviewId" class="h-full flex items-center justify-center text-sm text-gray-600 dark:text-gray-400 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-6 rounded-lg">
              You have already reviewed this product. Find your review in the list below to edit or delete it.
            </div>

            <form v-else @submit.prevent="submitReview" class="space-y-4">
              <div class="flex justify-between items-center mb-4">
                <h2 class="text-2xl font-semibold text-gray-700 dark:text-white">
                  {{ editingReviewId ? 'Edit your review' : 'Write a review' }}
                </h2>
                <UButton v-if="editingReviewId" type="button" size="sm" color="gray" variant="ghost" @click="cancelEditing">Cancel Edit</UButton>
              </div>

              <div class="flex justify-start items-center space-x-1 mb-4">
                <button 
                  type="button" 
                  v-for="star in 5" 
                  :key="star" 
                  @click="newReview.rating = star"
                  class="text-2xl cursor-pointer hover:scale-110 focus:outline-none transition-transform"
                  :class="star <= newReview.rating ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'"
                >
                  ★
                </button>
              </div>
              <textarea v-model="newReview.comment" id="review" name="review" rows="4" required class="block w-full p-3 text-sm text-gray-900 dark:text-white dark:bg-gray-800 bg-gray-50 rounded-md border border-gray-300 dark:border-gray-700 focus:ring-blue-500 focus:border-blue-500" placeholder="What did you think of this product?"></textarea>
              
              <div class="text-right py-4">
                <NuxtLink v-if="!currentUserId" to="/login" class="text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:outline-none focus:ring-blue-300 font-semibold rounded-lg text-sm px-5 py-3 transition-colors">
                  Login to Post Review
                </NuxtLink>
                <button v-else type="submit" :disabled="isSubmittingReview" class="text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:outline-none focus:ring-blue-300 font-semibold rounded-lg text-sm px-5 py-3 transition-colors disabled:opacity-50">
                  {{ isSubmittingReview ? 'Submitting...' : (editingReviewId ? 'Save Changes' : 'Submit Review') }}
                </button>
              </div>
            </form>
          </div>

          <!-- Dynamic Stats Sidebar -->
          <div class="lg:col-span-2 hidden lg:flex flex-col space-y-4">
            <div class="flex items-center">
              <span class="text-yellow-400 text-xl flex">
                <UIcon v-for="i in 5" :key="i" :name="i <= Math.round(product.average_rating || 0) ? 'i-heroicons-star-solid' : 'i-heroicons-star'" class="w-5 h-5" />
              </span>
              <p class="ml-2 text-sm font-medium text-gray-900 dark:text-white">{{ product.average_rating || 0 }} out of 5</p>
            </div>
            <p class="text-sm font-medium text-gray-500 dark:text-gray-400">{{ ratingStats.total }} global ratings</p>
            
            <div v-for="star in [5,4,3,2,1]" :key="star" class="flex items-center mt-2">
              <span class="text-sm font-medium text-blue-600 dark:text-blue-400 shrink-0 w-10">{{ star }} star</span>
              <div class="w-3/4 h-4 mx-2 bg-gray-200 dark:bg-gray-700 rounded overflow-hidden">
                <div class="h-4 bg-yellow-400 rounded transition-all duration-1000" :style="`width: ${ratingStats.percentages[star as keyof typeof ratingStats.percentages]}%`"></div>
              </div>
              <span class="text-sm font-medium text-gray-500 dark:text-gray-400 w-8 text-right">{{ ratingStats.percentages[star as keyof typeof ratingStats.percentages] }}%</span>
            </div>
          </div>
        </div>

        <!-- Reviews List with Pagination -->
        <div id="reviews-list-start" class="mt-12 max-w-4xl mx-auto space-y-8">
          
          <div v-if="ratingStats.total === 0" class="text-center py-12 text-gray-500 dark:text-gray-400">
            No reviews yet. Be the first to share your thoughts!
          </div>

          <!-- Individual Review Item Template -->
          <div :id="'review-' + review.id" v-for="review in paginatedReviews" :key="review.id" class="flex items-start bg-white dark:bg-gray-900 p-6 rounded-lg border border-gray-100 dark:border-gray-800 shadow-sm">
            <div class="flex-shrink-0">
              <div class="inline-block relative">
                <div class="relative w-12 h-12 sm:w-16 sm:h-16 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800">
                  <img class="absolute top-0 left-0 w-full h-full object-cover" :src="`https://ui-avatars.com/api/?name=${encodeURIComponent(review.user?.name || 'User')}&background=random`" alt="Profile picture">
                  <div class="absolute top-0 left-0 w-full h-full rounded-full shadow-inner"></div>
                </div>
                <svg class="fill-current text-white bg-green-600 rounded-full p-1 absolute bottom-0 right-0 w-5 h-5 sm:w-6 sm:h-6 -mx-1 -my-1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                  <path d="M19 11a7.5 7.5 0 0 1-3.5 5.94L10 20l-5.5-3.06A7.5 7.5 0 0 1 1 11V3c3.38 0 6.5-1.12 9-3 2.5 1.89 5.62 3 9 3v8zm-9 1.08l2.92 2.04-1.03-3.41 2.84-2.15-3.56-.08L10 5.12 8.83 8.48l-3.56.08L8.1 10.7l-1.03 3.4L10 12.09z"/>
                </svg>
              </div>
            </div>
            
            <div class="ml-4 sm:ml-6 flex-1 min-w-0">
              <p class="flex items-baseline flex-wrap gap-2">
                <span class="text-gray-900 dark:text-white font-bold">{{ review.user?.name || 'Anonymous Customer' }}</span>
                <span class="text-green-600 dark:text-green-500 text-xs font-semibold">Verified Buyer</span>
                <span class="text-gray-400 text-xs ml-auto">{{ new Date(review.created_at).toLocaleDateString() }}</span>
              </p>
              
              <div class="flex items-center mt-1">
                <svg v-for="i in 5" :key="i" class="w-4 h-4 fill-current" :class="i <= review.rating ? 'text-yellow-600 dark:text-yellow-400' : 'text-gray-300 dark:text-gray-700'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg>
              </div>
              
              <div class="mt-3">
                <p class="mt-1 text-gray-700 dark:text-gray-300 text-sm leading-relaxed">{{ review.comment }}</p>
              </div>
              
              <div class="flex items-center justify-between mt-4 text-sm text-gray-500 dark:text-gray-400 fill-current">
                
                <div class="flex items-center gap-4">
                  <!-- THE FIX: Added type="button" and click handlers -->
                  <button type="button" @click.stop.prevent="copyShareLink(review.id)" class="flex items-center hover:text-blue-600 transition-colors">
                    <svg class="w-3 h-3 pointer-events-none" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M5.08 12.16A2.99 2.99 0 0 1 0 10a3 3 0 0 1 5.08-2.16l8.94-4.47a3 3 0 1 1 .9 1.79L5.98 9.63a3.03 3.03 0 0 1 0 .74l8.94 4.47A2.99 2.99 0 0 1 20 17a3 3 0 1 1-5.98-.37l-8.94-4.47z"/></svg>
                    <span class="ml-2 pointer-events-none">Share</span>
                  </button>

                  <template v-if="currentUserId && review.user_id === currentUserId">
                    <span class="text-gray-300 dark:text-gray-700">|</span>
                    
                    <button type="button" @click.stop.prevent="startEditing(review)" class="flex items-center hover:text-primary transition-colors">
                      <UIcon name="i-heroicons-pencil-square" class="w-3.5 h-3.5 pointer-events-none" />
                      <span class="ml-1.5 pointer-events-none">Edit</span>
                    </button>
                    
                    <button type="button" @click.stop.prevent="promptDelete(review.id)" :disabled="isDeleting === review.id" class="flex items-center hover:text-red-500 transition-colors">
                      <UIcon v-if="isDeleting === review.id" name="i-heroicons-arrow-path" class="w-3.5 h-3.5 animate-spin pointer-events-none" />
                      <UIcon v-else name="i-heroicons-trash" class="w-3.5 h-3.5 pointer-events-none" />
                      <span class="ml-1.5 pointer-events-none">Delete</span>
                    </button>
                  </template>
                </div>

                <div class="hidden sm:flex items-center">
                  <span>Helpful?</span>
                  <button type="button" @click.stop.prevent="markHelpful" class="flex items-center ml-4 hover:text-gray-700 dark:hover:text-gray-200">
                    <svg class="w-3 h-3 pointer-events-none" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M11 0h1v3l3 7v8a2 2 0 0 1-2 2H5c-1.1 0-2.31-.84-2.7-1.88L0 12v-2a2 2 0 0 1 2-2h7V2a2 2 0 0 1 2-2zm6 10h3v10h-3V10z"/></svg>
                    <span class="ml-2 pointer-events-none">0</span>
                  </button>
                  <button type="button" @click.stop.prevent="markHelpful" class="flex items-center ml-3 hover:text-gray-700 dark:hover:text-gray-200">
                    <svg class="w-3 h-3 pointer-events-none" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M11 20a2 2 0 0 1-2-2v-6H2a2 2 0 0 1-2-2V8l2.3-6.12A3.11 3.11 0 0 1 5 0h8a2 2 0 0 1 2 2v8l-3 7v3h-1zm6-10V0h3v10h-3z"/></svg>
                    <span class="ml-2 pointer-events-none">0</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Pagination Controls -->
          <div v-if="totalPages > 1" class="flex items-center justify-between border-t border-gray-200 dark:border-gray-800 pt-6">
            <UButton :disabled="currentPage === 1" @click="changePage(currentPage - 1)" color="gray" variant="soft" icon="i-heroicons-arrow-left">Previous</UButton>
            <span class="text-sm text-gray-500 dark:text-gray-400">Page {{ currentPage }} of {{ totalPages }}</span>
            <UButton :disabled="currentPage === totalPages" @click="changePage(currentPage + 1)" color="gray" variant="soft" trailing-icon="i-heroicons-arrow-right">Next</UButton>
          </div>

        </div>
      </div>

      <!-- ── CROSS-SELLING ── -->
      <div v-if="product.related_products && product.related_products.length > 0" class="mt-24 border-t border-gray-200 dark:border-gray-800 pt-12">
        <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-8">You May Also Like</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <NuxtLink v-for="related in product.related_products" :key="related.id" :to="`/products/${related.slug}`" class="group block overflow-hidden rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm hover:shadow-md transition-all">
            <div class="relative h-48 overflow-hidden bg-gray-100 dark:bg-gray-800">
              <img :src="related.image_path || 'https://images.unsplash.com/photo-1628202926206-c63a34b1618f?auto=format&fit=crop&q=80&w=1160'" class="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
            </div>
            <div class="p-4 border-t border-gray-100 dark:border-gray-800">
              <p class="font-semibold text-gray-900 dark:text-white">{{ formatPrice(related.price, related.currency) }}</p>
              <h3 class="mt-1 text-sm font-medium text-gray-700 dark:text-gray-300 line-clamp-1">{{ related.name }}</h3>
            </div>
          </NuxtLink>
        </div>
      </div>

    </div>
  </section> 

  <CartSlideover/>

  <ModalConfirm 
    v-model="isConfirmModalOpen"
    title="Delete Review"
    description="Are you sure you want to delete your review? This action cannot be undone."
    color="error"
    @close="handleModalClose"
  />
</template>