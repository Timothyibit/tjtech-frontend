<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { resolveAvatarUrl } from '../../utils/resolveAvatarUrl'

const route = useRoute()
const config = useRuntimeConfig()
const toast = useToast()

const {
  addToCart,
  updateQuantity,
  removeFromCart,
  isInCart,
  getItemQuantity,
  canAdjustQuantity,
  openCart,
  cartTotal,
  cartCount
} = useCart()
const { getProductBySlugOrId, upsertProduct } = useTjStoreData()
const { isWishlisted, toggleWishlist, fetchWishlist } = useWishlist()
const { recordProductView, getRecentExcluding } = useRecentlyViewed()
const { user: currentUser, loggedIn, getStoredToken } = useUserSession()

const visitorId = ref('')

const ensureVisitorId = () => {
  if (!import.meta.client) return ''
  let existing = window.localStorage.getItem('tj_visitor_id')
  if (!existing) {
    existing = `v_${Math.random().toString(36).slice(2)}_${Date.now().toString(36)}`
    window.localStorage.setItem('tj_visitor_id', existing)
  }
  visitorId.value = existing
  return existing
}

const { data: remoteProduct, pending, refresh } = useAsyncData(`product-${route.params.slug}`, async () => {
  try {
    const token = getStoredToken()
    const vId = ensureVisitorId()
    const res: any = await $fetch(`${config.public.apiBaseUrl}/v1/products/${route.params.slug}`, {
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(vId ? { 'X-Visitor-Id': vId } : {})
      },
      credentials: 'include'
    })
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
const currentUserId = computed(() => currentUser.value?.id)

useSeoMeta({
  title: computed(() => product.value ? `${product.value.name} - TJ Tech` : 'Product Details - TJ Tech'),
  description: computed(() => product.value?.description || 'View product details.')
})

onMounted(() => {
  ensureVisitorId()
  if (loggedIn.value) fetchWishlist()
})

watch(product, (p) => {
  if (p && p.id) {
    recordProductView(p)
  }
}, { immediate: true })

const formatPrice = (price: number | string, currencyCode?: string) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currencyCode || product.value?.currency || 'NGN'
  }).format(Number(price || 0))
}

const getImageUrl = (path: string | null | undefined) => {
  return resolveAvatarUrl(path, config.public.apiBaseUrl) || null
}

const thumbnails = computed(() => {
  if (!product.value) return []
  const gallery: Array<{ id: string; src: string | null; alt: string; label: string }> = []
  const coverSrc = getImageUrl(product.value.image_path)
  if (coverSrc) {
    gallery.push({
      id: 'cover',
      src: coverSrc,
      alt: `${product.value.name} - Primary view`,
      label: 'Primary view'
    })
  }
  if (Array.isArray(product.value.images) && product.value.images.length > 0) {
    product.value.images.forEach((img: any, index: number) => {
      const src = getImageUrl(img.image_path)
      if (src) {
        gallery.push({
          id: `gallery-${img.id || index}`,
          src,
          alt: `${product.value.name} - View ${gallery.length + 1}`,
          label: `Gallery view ${index + 1}`
        })
      }
    })
  }
  return gallery
})

const activeIndex = ref(0)
const activeImage = computed(() => thumbnails.value[activeIndex.value] || thumbnails.value[0] || null)

watch(() => product.value?.id, () => {
  activeIndex.value = 0
})

// ==========================================
// MOBILE + DESKTOP ZOOM LIGHTBOX
// ==========================================
const isZoomOpen = ref(false)
const zoomScale = ref(1)
const panX = ref(0)
const panY = ref(0)
const isDragging = ref(false)
const dragStart = ref({ x: 0, y: 0, originX: 0, originY: 0 })
const pinchStartDist = ref<number | null>(null)
const pinchStartScale = ref(1)
const lastTapTime = ref(0)

const openZoomModal = () => {
  if (!activeImage.value?.src) return
  zoomScale.value = 1
  panX.value = 0
  panY.value = 0
  isZoomOpen.value = true
}

const setZoomLevel = (scale: number) => {
  zoomScale.value = scale
  if (scale <= 1) {
    panX.value = 0
    panY.value = 0
  }
}

const cycleZoom = () => {
  if (zoomScale.value < 1.8) setZoomLevel(2)
  else if (zoomScale.value < 2.8) setZoomLevel(3)
  else setZoomLevel(1)
}

const prevImage = () => {
  if (thumbnails.value.length <= 1) return
  activeIndex.value = (activeIndex.value - 1 + thumbnails.value.length) % thumbnails.value.length
  setZoomLevel(1)
}

const nextImage = () => {
  if (thumbnails.value.length <= 1) return
  activeIndex.value = (activeIndex.value + 1) % thumbnails.value.length
  setZoomLevel(1)
}

const onPointerDown = (e: PointerEvent) => {
  if (zoomScale.value <= 1) return
  isDragging.value = true
  dragStart.value = { x: e.clientX, y: e.clientY, originX: panX.value, originY: panY.value }
}

const onPointerMove = (e: PointerEvent) => {
  if (!isDragging.value || zoomScale.value <= 1) return
  const maxPan = 220 * (zoomScale.value - 1)
  panX.value = Math.max(-maxPan, Math.min(maxPan, dragStart.value.originX + (e.clientX - dragStart.value.x)))
  panY.value = Math.max(-maxPan, Math.min(maxPan, dragStart.value.originY + (e.clientY - dragStart.value.y)))
}

const onPointerUp = () => {
  isDragging.value = false
}

const getTouchDistance = (touches: TouchList) => {
  if (touches.length < 2) return 0
  const dx = touches[0].clientX - touches[1].clientX
  const dy = touches[0].clientY - touches[1].clientY
  return Math.hypot(dx, dy)
}

const onTouchStart = (e: TouchEvent) => {
  if (e.touches.length === 2) {
    pinchStartDist.value = getTouchDistance(e.touches)
    pinchStartScale.value = zoomScale.value
  } else if (e.touches.length === 1) {
    const now = Date.now()
    if (now - lastTapTime.value < 280) {
      setZoomLevel(zoomScale.value > 1 ? 1 : 2)
    }
    lastTapTime.value = now
  }
}

const onTouchMove = (e: TouchEvent) => {
  if (e.touches.length === 2 && pinchStartDist.value) {
    e.preventDefault()
    const currentDist = getTouchDistance(e.touches)
    const ratio = currentDist / pinchStartDist.value
    const next = Math.max(1, Math.min(3.5, Number((pinchStartScale.value * ratio).toFixed(2))))
    zoomScale.value = next
    if (next <= 1.05) {
      panX.value = 0
      panY.value = 0
    }
  }
}

const onTouchEnd = () => {
  pinchStartDist.value = null
}

// ==========================================
// SHARE & FAVORITES
// ==========================================
const shareProduct = async () => {
  if (!import.meta.client || !product.value) return
  const url = `${window.location.origin}${route.fullPath}`
  try {
    if (navigator.share) {
      await navigator.share({
        title: product.value.name,
        text: product.value.description?.slice(0, 120) || product.value.name,
        url
      })
      return
    }
  } catch (err: any) {
    if (err?.name === 'AbortError') return
  }

  try {
    await navigator.clipboard.writeText(url)
    toast.add({
      title: 'Product Link Copied',
      description: 'Shareable link copied to your clipboard.',
      color: 'success'
    })
  } catch {
    toast.add({
      title: 'Share Link Ready',
      description: url,
      color: 'info'
    })
  }
}

// ==========================================
// QUANTITY, ADD TO CART & CONFIRMATION POPUP
// ==========================================
const allowQty = computed(() => canAdjustQuantity(product.value))
const maxStock = computed(() => {
  const s = product.value?.stock_quantity
  return typeof s === 'number' && s >= 0 ? s : null
})
const isOutOfStock = computed(() => maxStock.value === 0)
const selectedQty = ref(1)

watch(() => product.value?.id, () => {
  selectedQty.value = 1
})

const inCartQty = computed(() => (product.value ? getItemQuantity(product.value.id) : 0))

const incrementSelectedQty = () => {
  if (!allowQty.value) return
  if (maxStock.value !== null && selectedQty.value >= maxStock.value) {
    toast.add({ title: 'Maximum Stock Reached', description: `Only ${maxStock.value} unit(s) available.`, color: 'warning' })
    return
  }
  selectedQty.value++
}

const decrementSelectedQty = () => {
  if (selectedQty.value > 1) selectedQty.value--
}

const isQuantityPopupOpen = ref(false)
const popupDetails = ref({
  productName: '',
  addedQty: 1,
  newCartQty: 1,
  unitPrice: 0,
  currency: 'NGN',
  isIncrement: false
})

const handleAddToCart = () => {
  if (!product.value) return

  if (isInCart(product.value.id) && !allowQty.value) {
    openCart()
    return
  }

  const res = addToCart(product.value, allowQty.value ? selectedQty.value : 1, { showNotice: false })
  if ((res.added || res.incremented) && allowQty.value) {
    popupDetails.value = {
      productName: product.value.name,
      addedQty: allowQty.value ? selectedQty.value : 1,
      newCartQty: res.newQuantity,
      unitPrice: Number(product.value.price || 0),
      currency: product.value.currency || 'NGN',
      isIncrement: res.incremented
    }
    isQuantityPopupOpen.value = true
  } else if (res.added && !allowQty.value) {
    openCart()
  }
}

const handleBuyNow = () => {
  if (!product.value) return
  if (!isInCart(product.value.id)) {
    addToCart(product.value, allowQty.value ? selectedQty.value : 1, { openDrawer: true, showNotice: false })
  } else {
    openCart()
  }
}

// ==========================================
// PRODUCT HIGHLIGHTS & ACCORDIONS
// ==========================================
const openAccordion = ref<string | null>('detail-1')

const fulfillmentPromise = computed(() => {
  if (!product.value) return ''
  return product.value.type === 'hardware'
    ? 'Tracked Courier Dispatch & 2-Year Enterprise Warranty'
    : 'Instant Encrypted Cloudflare R2 Delivery & Official Invoice'
})

const productHighlights = computed(() => {
  if (Array.isArray(product.value?.highlights) && product.value.highlights.length > 0) {
    return product.value.highlights
  }
  if (product.value?.type === 'hardware') {
    return [
      'QA burn-in tested and certified before dispatch',
      '2-year enterprise hardware warranty & technical diagnostics',
      'Tracked nationwide and international logistics delivery'
    ]
  }
  return [
    'Instant encrypted Cloudflare R2 download after checkout',
    'Verified purchase invoice issued automatically',
    'Dedicated customer support via AI & specialist helpdesk'
  ]
})

const links = computed(() => [
  { label: 'Home', icon: 'i-heroicons-home', to: '/' },
  { label: 'Products', to: '/products' },
  { label: product.value?.name || 'Loading...' }
])

// ==========================================
// REVIEWS LOGIC (CREATE, UPDATE, DELETE, FILTER, SORT, HELPFUL)
// ==========================================
const isSubmittingReview = ref(false)
const isDeleting = ref<number | null>(null)
const isVotingReview = ref<number | null>(null)
const editingReviewId = ref<number | null>(null)

const isConfirmModalOpen = ref(false)
const reviewToDelete = ref<number | null>(null)

const newReview = reactive({ rating: 5, comment: '' })
const reviewFilterRating = ref<number | null>(null)
const reviewSort = ref<'newest' | 'helpful' | 'highest' | 'lowest'>('newest')

const hasReviewed = computed(() => {
  if (!currentUserId.value || !product.value?.reviews) return false
  return product.value.reviews.some((r: any) => Number(r.user_id) === Number(currentUserId.value))
})

const startEditing = (review: any) => {
  editingReviewId.value = review.id
  newReview.rating = review.rating
  newReview.comment = review.comment || ''
  document.getElementById('review-form-container')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

const cancelEditing = () => {
  editingReviewId.value = null
  newReview.rating = 5
  newReview.comment = ''
}

const submitReview = async () => {
  if (!currentUserId.value) {
    toast.add({ title: 'Authentication Required', description: 'Please log in to share a review.', color: 'warning' })
    return navigateTo(`/login?redirect=${encodeURIComponent(route.fullPath)}`)
  }

  isSubmittingReview.value = true
  try {
    const authToken = getStoredToken()
    const method = editingReviewId.value ? 'PUT' : 'POST'
    const endpoint = editingReviewId.value
      ? `${config.public.apiBaseUrl}/v1/products/${product.value.id}/reviews/${editingReviewId.value}`
      : `${config.public.apiBaseUrl}/v1/products/${product.value.id}/reviews`

    await $fetch(endpoint, {
      method,
      headers: {
        Accept: 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
      },
      credentials: 'include',
      body: { ...newReview }
    })

    toast.add({
      title: editingReviewId.value ? 'Review Updated' : 'Review Submitted',
      description: 'Thank you for sharing verified product feedback.',
      color: 'success'
    })
    cancelEditing()
    await refresh().catch(() => {})
    if (remoteProduct.value) {
      upsertProduct(remoteProduct.value, remoteProduct.value.id)
    }
  } catch (err: any) {
    toast.add({
      title: 'Action Failed',
      description: err?.data?.message || err?.response?._data?.message || 'Unable to save your review. Please try again.',
      color: 'error'
    })
  } finally {
    isSubmittingReview.value = false
  }
}

const copyShareLink = async (reviewId: number) => {
  try {
    const url = `${window.location.origin}${route.path}#review-${reviewId}`
    await navigator.clipboard.writeText(url)
    toast.add({ title: 'Review Link Copied', description: 'Shareable review link copied to clipboard.', color: 'info' })
  } catch {
    toast.add({ title: 'Copy Failed', description: 'Could not copy link.', color: 'error' })
  }
}

const voteHelpful = async (review: any, vote: 'helpful' | 'not_helpful') => {
  if (!product.value?.id || !review?.id) return
  isVotingReview.value = review.id
  try {
    const authToken = getStoredToken()
    const vId = ensureVisitorId()
    const res: any = await $fetch(`${config.public.apiBaseUrl}/v1/products/${product.value.id}/reviews/${review.id}/helpful`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        ...(vId ? { 'X-Visitor-Id': vId } : {})
      },
      credentials: 'include',
      body: { vote }
    })

    review.helpful_count = res.helpful_count ?? review.helpful_count ?? 0
    review.not_helpful_count = res.not_helpful_count ?? review.not_helpful_count ?? 0
    review.user_vote = res.user_vote ?? null

    toast.add({
      title: res.user_vote ? 'Feedback Saved' : 'Vote Removed',
      description: res.user_vote === 'helpful' ? 'Marked this review as helpful.' : 'Updated your helpfulness vote.',
      color: 'success'
    })
  } catch (err: any) {
    toast.add({
      title: 'Vote Failed',
      description: err?.response?._data?.message || 'Could not record vote right now.',
      color: 'error'
    })
  } finally {
    isVotingReview.value = null
  }
}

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
    const authToken = getStoredToken()
    await $fetch(`${config.public.apiBaseUrl}/v1/products/${product.value.id}/reviews/${delId}`, {
      method: 'DELETE',
      headers: {
        Accept: 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
      },
      credentials: 'include'
    })

    const updatedReviews = (product.value.reviews || []).filter((r: any) => r.id !== delId)
    upsertProduct({ ...product.value, reviews: updatedReviews }, product.value.id)

    toast.add({ title: 'Review Deleted', color: 'success' })
    if (editingReviewId.value === delId) cancelEditing()
    await refresh().catch(() => {})
  } catch (err: any) {
    toast.add({
      title: 'Delete Failed',
      description: err?.data?.message || err?.response?._data?.message || 'Unable to delete review.',
      color: 'error'
    })
  } finally {
    isDeleting.value = null
    reviewToDelete.value = null
  }
}

// ==========================================
// REVIEWS STATS, FILTER & PAGINATION
// ==========================================
const ratingStats = computed(() => {
  const stats = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
  const total = product.value?.reviews?.length || 0
  if (total === 0) return { counts: stats, percentages: stats, total }

  product.value.reviews.forEach((r: any) => {
    if (stats[r.rating as keyof typeof stats] !== undefined) {
      stats[r.rating as keyof typeof stats]++
    }
  })

  const percentages = {
    5: Math.round((stats[5] / total) * 100),
    4: Math.round((stats[4] / total) * 100),
    3: Math.round((stats[3] / total) * 100),
    2: Math.round((stats[2] / total) * 100),
    1: Math.round((stats[1] / total) * 100)
  }
  return { counts: stats, percentages, total }
})

const filteredSortedReviews = computed(() => {
  const raw = Array.isArray(product.value?.reviews) ? [...product.value.reviews] : []
  const filtered = reviewFilterRating.value
    ? raw.filter((r: any) => Number(r.rating) === reviewFilterRating.value)
    : raw

  return filtered.sort((a: any, b: any) => {
    if (reviewSort.value === 'helpful') {
      return Number(b.helpful_count || 0) - Number(a.helpful_count || 0)
    }
    if (reviewSort.value === 'highest') {
      return Number(b.rating || 0) - Number(a.rating || 0)
    }
    if (reviewSort.value === 'lowest') {
      return Number(a.rating || 0) - Number(b.rating || 0)
    }
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  })
})

const currentPage = ref(1)
const reviewsPerPage = 5

watch([reviewFilterRating, reviewSort], () => {
  currentPage.value = 1
})

const paginatedReviews = computed(() => {
  const start = (currentPage.value - 1) * reviewsPerPage
  return filteredSortedReviews.value.slice(start, start + reviewsPerPage)
})

const totalPages = computed(() => {
  return Math.max(1, Math.ceil(filteredSortedReviews.value.length / reviewsPerPage))
})

const changePage = (page: number) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
    document.getElementById('reviews-list-start')?.scrollIntoView({ behavior: 'smooth' })
  }
}

const recentlyViewedList = computed(() => {
  if (!product.value?.id) return []
  return getRecentExcluding(product.value.id)
})

const sortOptions = [
  { label: 'Most Recent', value: 'newest' },
  { label: 'Most Helpful', value: 'helpful' },
  { label: 'Highest Rating', value: 'highest' },
  { label: 'Lowest Rating', value: 'lowest' }
]
</script>

<template>
  <div>
    <GlobalLoader v-if="pending && !product" />

    <div v-else-if="error || !product" class="min-h-screen flex items-center justify-center text-center px-4">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Product Not Found</h1>
        <p class="text-gray-500 mt-2">The item you are looking for does not exist or has been removed.</p>
        <UButton class="mt-4" to="/products">Back to Store</UButton>
      </div>
    </div>

    <section v-else class="px-4 md:px-8 mt-6 pb-28 sm:pb-20" aria-label="Product detail">
      <div class="max-w-xl mx-auto lg:max-w-7xl">
        <div class="mb-6">
          <UBreadcrumb :links="links" />
        </div>

        <div class="grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
          <!-- ── IMAGE GALLERY WITH MOBILE + DESKTOP ZOOM ── -->
          <div class="w-full lg:sticky lg:top-24">
            <div class="flex flex-col-reverse sm:flex-row gap-4">
              <div
                v-if="thumbnails.length > 1"
                class="flex flex-row sm:flex-col gap-2.5 sm:w-20 shrink-0 overflow-x-auto sm:overflow-y-auto pb-1 sm:pb-0"
                role="listbox"
              >
                <button
                  v-for="(thumb, idx) in thumbnails"
                  :key="thumb.id"
                  type="button"
                  class="aspect-square w-16 sm:w-full shrink-0 cursor-pointer rounded-lg border-2 p-1 overflow-hidden transition-all bg-white dark:bg-gray-800"
                  :class="activeIndex === idx ? 'border-primary shadow-sm' : 'border-gray-200 dark:border-gray-700 hover:border-gray-400'"
                  @click="activeIndex = idx"
                >
                  <img :src="thumb.src!" :alt="thumb.alt" class="w-full h-full object-contain">
                </button>
              </div>

              <div class="relative group flex-1 min-w-0 bg-gray-50 dark:bg-gray-800/50 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800 p-4 sm:p-6 flex items-center justify-center min-h-[300px] sm:min-h-[420px]">
                <template v-if="activeImage?.src">
                  <button
                    type="button"
                    class="w-full h-full flex items-center justify-center focus:outline-none cursor-zoom-in"
                    aria-label="Tap to zoom product image"
                    @click="openZoomModal"
                  >
                    <img
                      :src="activeImage.src"
                      :alt="activeImage.alt"
                      class="w-full max-h-[360px] md:max-h-[480px] object-contain transition-transform duration-500 sm:group-hover:scale-110"
                    >
                  </button>

                  <UButton
                    icon="i-lucide-zoom-in"
                    color="neutral"
                    variant="solid"
                    size="sm"
                    label="Zoom"
                    class="absolute bottom-3 right-3 shadow-md bg-white/95 dark:bg-gray-900/95 text-gray-800 dark:text-gray-100"
                    @click="openZoomModal"
                  />

                  <div
                    v-if="thumbnails.length > 1"
                    class="absolute bottom-3 left-3 flex items-center gap-1"
                  >
                    <UButton
                      icon="i-lucide-chevron-left"
                      color="neutral"
                      variant="solid"
                      size="xs"
                      square
                      class="bg-white/90 dark:bg-gray-900/90 text-gray-800 dark:text-gray-100"
                      aria-label="Previous image"
                      @click="prevImage"
                    />
                    <UButton
                      icon="i-lucide-chevron-right"
                      color="neutral"
                      variant="solid"
                      size="xs"
                      square
                      class="bg-white/90 dark:bg-gray-900/90 text-gray-800 dark:text-gray-100"
                      aria-label="Next image"
                      @click="nextImage"
                    />
                  </div>
                </template>

                <div v-else class="flex flex-col items-center justify-center text-gray-400 py-16 gap-3">
                  <UIcon :name="product.type === 'hardware' ? 'i-lucide-cpu' : 'i-lucide-layers'" class="w-16 h-16" />
                  <span class="text-xs uppercase tracking-widest">{{ (product.type || 'digital').replace('_', ' ') }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- ── CONTIGUOUS PURCHASE MODULE ── -->
          <div class="w-full space-y-6">
            <div>
              <div class="flex items-center justify-between gap-4 mb-3">
                <p class="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  <span class="text-primary">{{ (product.type || 'digital').replace('_', ' ') }}</span>
                  <span> &middot; </span>
                  <span :class="isOutOfStock ? 'text-rose-500' : 'text-emerald-600 dark:text-emerald-400'">
                    {{ isOutOfStock ? 'Out of Stock' : (maxStock !== null ? `${maxStock} in stock` : 'In Stock') }}
                  </span>
                  <span v-if="product.sku"> &middot; SKU {{ product.sku }}</span>
                </p>

                <div class="flex items-center gap-1.5">
                  <UTooltip text="Share product">
                    <UButton
                      icon="i-lucide-share-2"
                      color="neutral"
                      variant="ghost"
                      size="sm"
                      square
                      aria-label="Share product"
                      @click="shareProduct"
                    />
                  </UTooltip>
                  <UTooltip :text="isWishlisted(product.id) ? 'Saved in Favorites' : 'Save to Favorites'">
                    <UButton
                      :icon="isWishlisted(product.id) ? 'i-heroicons-heart-solid' : 'i-heroicons-heart'"
                      :color="isWishlisted(product.id) ? 'error' : 'neutral'"
                      variant="ghost"
                      size="sm"
                      square
                      :aria-pressed="isWishlisted(product.id)"
                      aria-label="Toggle favorite"
                      @click="toggleWishlist(product)"
                    />
                  </UTooltip>
                </div>
              </div>

              <h1 class="text-2xl font-bold text-gray-900 md:text-3xl dark:text-white tracking-tight">
                {{ product.name }}
              </h1>

              <div class="flex items-center flex-wrap gap-3 mt-2.5">
                <div class="flex items-center text-amber-400">
                  <UIcon
                    v-for="i in 5"
                    :key="i"
                    :name="i <= Math.round(product.average_rating || 0) ? 'i-heroicons-star-solid' : 'i-heroicons-star'"
                    class="w-4 h-4"
                  />
                </div>
                <span class="text-sm font-semibold text-gray-900 dark:text-white tabular-nums">
                  {{ product.average_rating || 0 }}
                </span>
                <a href="#reviews" class="text-sm text-primary hover:underline font-medium">
                  ({{ ratingStats.total }} {{ ratingStats.total === 1 ? 'review' : 'reviews' }})
                </a>
              </div>

              <div class="mt-5 flex items-baseline gap-3">
                <p class="text-3xl md:text-4xl font-bold tabular-nums text-gray-900 dark:text-white">
                  {{ formatPrice(product.price) }}
                </p>
                <span v-if="allowQty && selectedQty > 1" class="text-sm text-gray-500 dark:text-gray-400 tabular-nums">
                  Subtotal for {{ selectedQty }}: <strong class="text-gray-900 dark:text-white">{{ formatPrice(Number(product.price) * selectedQty) }}</strong>
                </span>
              </div>

              <p class="text-gray-600 mt-4 text-base leading-relaxed dark:text-gray-400">
                {{ product.description }}
              </p>
            </div>

            <USeparator />

            <!-- Quantity Controls & Cart Actions -->
            <div class="space-y-4">
              <div v-if="allowQty && !isOutOfStock" class="flex items-center justify-between">
                <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Quantity</span>
                <div class="flex items-center gap-3">
                  <div class="inline-flex items-center rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900">
                    <button
                      type="button"
                      class="px-3 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-l-lg transition-colors"
                      aria-label="Decrease quantity"
                      @click="decrementSelectedQty"
                    >
                      <UIcon name="i-lucide-minus" class="w-4 h-4" />
                    </button>
                    <span class="px-4 py-2 text-sm font-semibold tabular-nums text-gray-900 dark:text-white min-w-[44px] text-center">
                      {{ selectedQty }}
                    </span>
                    <button
                      type="button"
                      class="px-3 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-r-lg transition-colors disabled:opacity-40"
                      :disabled="maxStock !== null && selectedQty >= maxStock"
                      aria-label="Increase quantity"
                      @click="incrementSelectedQty"
                    >
                      <UIcon name="i-lucide-plus" class="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div v-else-if="!allowQty" class="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                <UIcon name="i-lucide-shield-check" class="w-4 h-4 text-primary shrink-0" />
                <span>Single-license digital entitlement (1 unit per order) &middot; {{ fulfillmentPromise }}</span>
              </div>

              <div class="flex flex-col sm:flex-row gap-3">
                <button
                  v-if="isInCart(product.id) && !allowQty"
                  type="button"
                  class="flex-1 px-6 py-3.5 text-emerald-700 dark:text-emerald-400 text-sm font-semibold rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 transition-colors hover:bg-emerald-100 dark:hover:bg-emerald-950/60"
                  @click="openCart"
                >
                  In Cart (1) &mdash; View Cart
                </button>

                <button
                  v-else
                  type="button"
                  :disabled="isOutOfStock"
                  class="flex-1 px-6 py-3.5 text-gray-900 dark:text-white text-sm font-semibold rounded-xl bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50"
                  @click="handleAddToCart"
                >
                  <template v-if="isOutOfStock">Out of Stock</template>
                  <template v-else-if="isInCart(product.id)">
                    Add {{ selectedQty > 1 ? `+${selectedQty}` : 'Another' }} ({{ inCartQty }} in Cart)
                  </template>
                  <template v-else>
                    Add to Cart &middot; {{ formatPrice(Number(product.price) * (allowQty ? selectedQty : 1)) }}
                  </template>
                </button>

                <button
                  type="button"
                  :disabled="isOutOfStock"
                  class="flex-1 px-6 py-3.5 text-white text-sm font-semibold rounded-xl bg-primary hover:bg-primary/90 transition-colors shadow-sm disabled:opacity-50"
                  @click="handleBuyNow"
                >
                  Buy Now
                </button>
              </div>

              <!-- Quick remove or inspect when already in cart -->
              <div v-if="isInCart(product.id)" class="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 pt-1">
                <span>Currently in cart: <strong class="text-gray-900 dark:text-white tabular-nums">{{ inCartQty }}</strong> &middot; Total Cart: <strong class="text-gray-900 dark:text-white tabular-nums">{{ formatPrice(cartTotal) }}</strong></span>
                <div class="flex items-center gap-3">
                  <button type="button" class="text-primary hover:underline font-medium" @click="openCart">Open Cart ({{ cartCount }})</button>
                  <button type="button" class="text-rose-500 hover:underline" @click="removeFromCart(product.id)">Remove</button>
                </div>
              </div>
            </div>

            <!-- Highlights & Fulfillment -->
            <div class="rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-800 p-4 space-y-2.5">
              <div class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                <UIcon :name="product.type === 'hardware' ? 'i-lucide-truck' : 'i-lucide-zap'" class="w-4 h-4 text-primary" />
                <span>{{ fulfillmentPromise }}</span>
              </div>
              <ul class="space-y-1.5 text-sm text-gray-700 dark:text-gray-300">
                <li v-for="(hl, i) in productHighlights" :key="i" class="flex items-start gap-2">
                  <UIcon name="i-lucide-check" class="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{{ hl }}</span>
                </li>
              </ul>
            </div>

            <!-- Specification & Guarantee Accordions -->
            <div class="space-y-3">
              <div class="border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
                <button
                  type="button"
                  class="w-full px-5 py-3.5 text-sm font-semibold text-gray-900 dark:text-white flex items-center justify-between bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  @click="openAccordion = openAccordion === 'detail-1' ? null : 'detail-1'"
                >
                  <span>Overview &amp; Specifications</span>
                  <UIcon :class="openAccordion === 'detail-1' ? 'rotate-180' : ''" class="w-5 h-5 transition-transform duration-300" name="i-heroicons-chevron-down" />
                </button>
                <div class="grid transition-all duration-300 ease-in-out bg-white dark:bg-gray-900" :style="{ gridTemplateRows: openAccordion === 'detail-1' ? '1fr' : '0fr' }">
                  <div class="overflow-hidden">
                    <div class="p-5 text-sm text-gray-600 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800 leading-relaxed">
                      {{ product.description }}
                    </div>
                  </div>
                </div>
              </div>

              <div class="border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
                <button
                  type="button"
                  class="w-full px-5 py-3.5 text-sm font-semibold text-gray-900 dark:text-white flex items-center justify-between bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  @click="openAccordion = openAccordion === 'detail-2' ? null : 'detail-2'"
                >
                  <span>Delivery, Payment &amp; Refund Guarantee</span>
                  <UIcon :class="openAccordion === 'detail-2' ? 'rotate-180' : ''" class="w-5 h-5 transition-transform duration-300" name="i-heroicons-chevron-down" />
                </button>
                <div class="grid transition-all duration-300 ease-in-out bg-white dark:bg-gray-900" :style="{ gridTemplateRows: openAccordion === 'detail-2' ? '1fr' : '0fr' }">
                  <div class="overflow-hidden">
                    <div class="p-5 text-sm text-gray-600 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800 leading-relaxed space-y-2">
                      <p>Payments are processed securely via Paystack, Flutterwave, and Squad (GTCO) in NGN or USD.</p>
                      <p v-if="product.type === 'hardware'">Hardware orders include tracked delivery, pre-dispatch QA verification, and a 2-year warranty. Refunds and cancellations are managed directly by T-J Tech Support.</p>
                      <p v-else>Digital suites unlock immediately inside your dashboard under My Orders &amp; Downloads using time-limited encrypted R2 links.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- ── CUSTOMER REVIEWS SECTION ── -->
        <div id="reviews" class="mt-24 border-t border-gray-200 dark:border-gray-800 pt-12">
          <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 class="text-2xl font-bold text-gray-900 dark:text-white">Customer Reviews</h2>
              <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Verified feedback from customers using {{ product.name }}.
              </p>
            </div>

            <div class="flex items-center gap-3">
              <UButton
                v-if="reviewFilterRating"
                size="xs"
                color="neutral"
                variant="soft"
                :label="`Showing ${reviewFilterRating}-star · Clear`"
                @click="reviewFilterRating = null"
              />
              <USelect
                v-model="reviewSort"
                :items="sortOptions"
                size="sm"
                class="w-44"
              />
            </div>
          </div>

          <!-- Review Form & Interactive Rating Breakdown -->
          <div id="review-form-container" class="p-5 sm:p-6 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-sm grid grid-cols-1 lg:grid-cols-6 gap-8">
            <div class="lg:col-span-4">
              <div v-if="hasReviewed && !editingReviewId" class="h-full flex flex-col justify-center gap-2 text-sm text-gray-600 dark:text-gray-400 bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 p-6 rounded-xl">
                <p class="font-semibold text-gray-900 dark:text-white">You have already reviewed this product.</p>
                <p>Use the Edit or Delete button on your review card below to update your rating or comment anytime.</p>
              </div>

              <form v-else class="space-y-4" @submit.prevent="submitReview">
                <div class="flex justify-between items-center">
                  <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
                    {{ editingReviewId ? 'Edit your review' : 'Write a review' }}
                  </h3>
                  <UButton v-if="editingReviewId" type="button" size="sm" color="neutral" variant="ghost" @click="cancelEditing">
                    Cancel Edit
                  </UButton>
                </div>

                <div class="flex items-center gap-1.5">
                  <button
                    v-for="star in 5"
                    :key="star"
                    type="button"
                    class="text-2xl cursor-pointer hover:scale-110 focus:outline-none transition-transform"
                    :class="star <= newReview.rating ? 'text-amber-400' : 'text-gray-300 dark:text-gray-600'"
                    :aria-label="`Rate ${star} stars`"
                    @click="newReview.rating = star"
                  >
                    &#9733;
                  </button>
                  <span class="text-xs text-gray-500 ml-2">{{ newReview.rating }} / 5 stars</span>
                </div>

                <textarea
                  id="review"
                  v-model="newReview.comment"
                  name="review"
                  rows="4"
                  required
                  class="block w-full p-3 text-sm text-gray-900 dark:text-white dark:bg-gray-800 bg-gray-50 rounded-lg border border-gray-300 dark:border-gray-700 focus:ring-primary focus:border-primary"
                  placeholder="Share how this performed in your workflow or team..."
                />

                <div class="text-right">
                  <NuxtLink
                    v-if="!currentUserId"
                    :to="`/login?redirect=${encodeURIComponent(route.fullPath)}`"
                    class="inline-flex items-center text-white bg-primary hover:bg-primary/90 font-semibold rounded-lg text-sm px-5 py-2.5 transition-colors"
                  >
                    Sign in to Post Review
                  </NuxtLink>
                  <button
                    v-else
                    type="submit"
                    :disabled="isSubmittingReview"
                    class="text-white bg-primary hover:bg-primary/90 font-semibold rounded-lg text-sm px-5 py-2.5 transition-colors disabled:opacity-50"
                  >
                    {{ isSubmittingReview ? 'Saving...' : (editingReviewId ? 'Save Changes' : 'Submit Review') }}
                  </button>
                </div>
              </form>
            </div>

            <!-- Interactive Stats Sidebar (clickable rating filter bars) -->
            <div class="lg:col-span-2 flex flex-col justify-center space-y-3 border-t lg:border-t-0 lg:border-l border-gray-100 dark:border-gray-800 pt-6 lg:pt-0 lg:pl-6">
              <div class="flex items-center gap-2">
                <div class="flex text-amber-400">
                  <UIcon
                    v-for="i in 5"
                    :key="i"
                    :name="i <= Math.round(product.average_rating || 0) ? 'i-heroicons-star-solid' : 'i-heroicons-star'"
                    class="w-5 h-5"
                  />
                </div>
                <p class="text-sm font-semibold text-gray-900 dark:text-white tabular-nums">
                  {{ product.average_rating || 0 }} out of 5
                </p>
              </div>
              <p class="text-xs text-gray-500 dark:text-gray-400">
                {{ ratingStats.total }} global {{ ratingStats.total === 1 ? 'rating' : 'ratings' }} (click a bar to filter)
              </p>

              <button
                v-for="star in [5, 4, 3, 2, 1]"
                :key="star"
                type="button"
                class="flex items-center w-full text-left rounded-md px-1.5 py-1 transition-colors"
                :class="reviewFilterRating === star ? 'bg-amber-50 dark:bg-amber-950/30 ring-1 ring-amber-400/50' : 'hover:bg-gray-50 dark:hover:bg-gray-800/60'"
                @click="reviewFilterRating = reviewFilterRating === star ? null : star"
              >
                <span class="text-xs font-medium text-primary shrink-0 w-10">{{ star }} star</span>
                <div class="flex-1 h-3 mx-2 bg-gray-200 dark:bg-gray-700 rounded overflow-hidden">
                  <div
                    class="h-3 bg-amber-400 rounded transition-all duration-500"
                    :style="{ width: `${ratingStats.percentages[star as keyof typeof ratingStats.percentages]}%` }"
                  />
                </div>
                <span class="text-xs font-medium text-gray-500 dark:text-gray-400 w-9 text-right tabular-nums">
                  {{ ratingStats.percentages[star as keyof typeof ratingStats.percentages] }}%
                </span>
              </button>
            </div>
          </div>

          <!-- Reviews List -->
          <div id="reviews-list-start" class="mt-10 space-y-5">
            <div v-if="filteredSortedReviews.length === 0" class="text-center py-12 text-gray-500 dark:text-gray-400 bg-gray-50/50 dark:bg-gray-900/30 rounded-xl border border-dashed border-gray-200 dark:border-gray-800">
              {{ reviewFilterRating ? `No ${reviewFilterRating}-star reviews yet.` : 'No reviews yet. Be the first to share your thoughts!' }}
            </div>

            <div
              v-for="review in paginatedReviews"
              :id="'review-' + review.id"
              :key="review.id"
              class="flex items-start bg-white dark:bg-gray-900 p-5 sm:p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm"
            >
              <UserAvatar
                :src="review.user?.avatar"
                :name="review.user?.name || 'Customer'"
                size="md"
                class="shrink-0"
              />

              <div class="ml-4 flex-1 min-w-0">
                <div class="flex items-baseline flex-wrap gap-2">
                  <span class="text-gray-900 dark:text-white font-semibold">
                    {{ review.user?.name || 'Verified Customer' }}
                  </span>
                  <span v-if="review.is_verified_purchase" class="text-emerald-600 dark:text-emerald-400 text-xs font-medium flex items-center gap-1">
                    <UIcon name="i-lucide-badge-check" class="w-3.5 h-3.5" />
                    Verified Buyer
                  </span>
                  <span class="text-gray-400 text-xs sm:ml-auto">
                    {{ new Date(review.created_at).toLocaleDateString() }}
                  </span>
                </div>

                <div class="flex items-center mt-1 text-amber-400">
                  <UIcon
                    v-for="i in 5"
                    :key="i"
                    :name="i <= review.rating ? 'i-heroicons-star-solid' : 'i-heroicons-star'"
                    class="w-4 h-4"
                  />
                </div>

                <p class="mt-2.5 text-gray-700 dark:text-gray-300 text-sm leading-relaxed">
                  {{ review.comment }}
                </p>

                <!-- Admin Response if present -->
                <div
                  v-if="review.admin_reply"
                  class="mt-3 p-3.5 rounded-lg bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 text-xs space-y-1"
                >
                  <p class="font-semibold text-primary flex items-center gap-1.5">
                    <UIcon name="i-lucide-shield-check" class="w-3.5 h-3.5" />
                    T-J Technologies Response
                  </p>
                  <p class="text-gray-700 dark:text-gray-300 leading-relaxed">{{ review.admin_reply }}</p>
                </div>

                <div class="flex flex-wrap items-center justify-between gap-4 mt-4 pt-3 border-t border-gray-100 dark:border-gray-800 text-xs text-gray-500 dark:text-gray-400">
                  <div class="flex items-center gap-4">
                    <button
                      type="button"
                      class="flex items-center gap-1.5 hover:text-primary transition-colors"
                      @click.stop.prevent="copyShareLink(review.id)"
                    >
                      <UIcon name="i-lucide-share-2" class="w-3.5 h-3.5" />
                      <span>Share</span>
                    </button>

                    <template v-if="currentUserId && Number(review.user_id) === Number(currentUserId)">
                      <button
                        type="button"
                        class="flex items-center gap-1 hover:text-primary transition-colors"
                        @click.stop.prevent="startEditing(review)"
                      >
                        <UIcon name="i-heroicons-pencil-square" class="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        :disabled="isDeleting === review.id"
                        class="flex items-center gap-1 hover:text-rose-500 transition-colors"
                        @click.stop.prevent="promptDelete(review.id)"
                      >
                        <UIcon :name="isDeleting === review.id ? 'i-heroicons-arrow-path' : 'i-heroicons-trash'" class="w-3.5 h-3.5" :class="{ 'animate-spin': isDeleting === review.id }" />
                        <span>Delete</span>
                      </button>
                    </template>
                  </div>

                  <div class="flex items-center gap-2">
                    <span>Helpful?</span>
                    <button
                      type="button"
                      :disabled="isVotingReview === review.id"
                      class="inline-flex items-center gap-1 px-2 py-1 rounded-md border transition-colors"
                      :class="review.user_vote === 'helpful' ? 'border-emerald-500 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30' : 'border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800'"
                      @click.stop.prevent="voteHelpful(review, 'helpful')"
                    >
                      <UIcon name="i-lucide-thumbs-up" class="w-3.5 h-3.5" />
                      <span class="tabular-nums">{{ review.helpful_count ?? 0 }}</span>
                    </button>
                    <button
                      type="button"
                      :disabled="isVotingReview === review.id"
                      class="inline-flex items-center gap-1 px-2 py-1 rounded-md border transition-colors"
                      :class="review.user_vote === 'not_helpful' ? 'border-rose-500 text-rose-600 bg-rose-50 dark:bg-rose-950/30' : 'border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800'"
                      @click.stop.prevent="voteHelpful(review, 'not_helpful')"
                    >
                      <UIcon name="i-lucide-thumbs-down" class="w-3.5 h-3.5" />
                      <span class="tabular-nums">{{ review.not_helpful_count ?? 0 }}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div v-if="totalPages > 1" class="flex items-center justify-between border-t border-gray-200 dark:border-gray-800 pt-6">
              <UButton :disabled="currentPage === 1" color="neutral" variant="soft" icon="i-heroicons-arrow-left" @click="changePage(currentPage - 1)">
                Previous
              </UButton>
              <span class="text-sm text-gray-500 dark:text-gray-400">Page {{ currentPage }} of {{ totalPages }}</span>
              <UButton :disabled="currentPage === totalPages" color="neutral" variant="soft" trailing-icon="i-heroicons-arrow-right" @click="changePage(currentPage + 1)">
                Next
              </UButton>
            </div>
          </div>
        </div>

        <!-- ── RELATED PRODUCTS ── -->
        <div v-if="product.related_products && product.related_products.length > 0" class="mt-20 border-t border-gray-200 dark:border-gray-800 pt-12">
          <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-8">You May Also Like</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <NuxtLink
              v-for="related in product.related_products"
              :key="related.id"
              :to="`/products/${related.slug || related.id}`"
              class="group block overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm hover:shadow-md transition-all"
            >
              <div class="relative aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-800">
                <img
                  v-if="getImageUrl(related.image_path)"
                  :src="getImageUrl(related.image_path)!"
                  :alt="related.name"
                  class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                >
                <div v-else class="w-full h-full flex items-center justify-center text-gray-400">
                  <UIcon :name="related.type === 'hardware' ? 'i-lucide-cpu' : 'i-lucide-layers'" class="w-8 h-8" />
                </div>
              </div>
              <div class="p-4 border-t border-gray-100 dark:border-gray-800">
                <p class="font-semibold text-gray-900 dark:text-white tabular-nums">{{ formatPrice(related.price, related.currency) }}</p>
                <h3 class="mt-1 text-sm font-medium text-gray-700 dark:text-gray-300 line-clamp-1">{{ related.name }}</h3>
              </div>
            </NuxtLink>
          </div>
        </div>

        <!-- ── RECENTLY VIEWED ── -->
        <div v-if="recentlyViewedList.length > 0" class="mt-16 border-t border-gray-200 dark:border-gray-800 pt-10">
          <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-6">Recently Viewed</h2>
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <NuxtLink
              v-for="recent in recentlyViewedList"
              :key="recent.id"
              :to="`/products/${recent.slug || recent.id}`"
              class="group block overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900"
            >
              <div class="aspect-[4/3] bg-gray-100 dark:bg-gray-800 overflow-hidden">
                <img
                  v-if="getImageUrl(recent.image_path)"
                  :src="getImageUrl(recent.image_path)!"
                  :alt="recent.name"
                  class="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                >
                <div v-else class="w-full h-full flex items-center justify-center text-gray-400">
                  <UIcon :name="recent.type === 'hardware' ? 'i-lucide-cpu' : 'i-lucide-layers'" class="w-7 h-7" />
                </div>
              </div>
              <div class="p-3">
                <p class="text-xs font-semibold text-gray-900 dark:text-white tabular-nums">{{ formatPrice(recent.price, recent.currency) }}</p>
                <p class="text-xs text-gray-600 dark:text-gray-400 line-clamp-1 mt-0.5">{{ recent.name }}</p>
              </div>
            </NuxtLink>
          </div>
        </div>
      </div>

      <!-- Mobile Sticky Bottom Purchase Bar -->
      <div class="fixed bottom-0 inset-x-0 z-30 sm:hidden bg-white/95 dark:bg-gray-950/95 backdrop-blur border-t border-gray-200 dark:border-gray-800 px-4 py-2.5 flex items-center justify-between gap-3">
        <div class="min-w-0">
          <p class="text-xs text-gray-500 dark:text-gray-400 truncate">{{ product.name }}</p>
          <p class="text-base font-bold text-gray-900 dark:text-white tabular-nums">{{ formatPrice(product.price) }}</p>
        </div>
        <UButton
          color="primary"
          size="md"
          :disabled="isOutOfStock"
          class="shrink-0 font-semibold"
          @click="handleAddToCart"
        >
          {{ isOutOfStock ? 'Out of Stock' : (isInCart(product.id) && !allowQty ? 'View Cart' : (isInCart(product.id) ? `Add (+${selectedQty})` : 'Add to Cart')) }}
        </UButton>
      </div>
    </section>

    <!-- ── MOBILE + DESKTOP INTERACTIVE ZOOM LIGHTBOX ── -->
    <UModal v-model:open="isZoomOpen" fullscreen>
      <template #content>
        <div class="flex flex-col h-[100dvh] w-full bg-gray-950 text-white select-none">
          <div class="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-gray-800 shrink-0">
            <div class="flex items-center gap-3 min-w-0">
              <span class="text-sm font-semibold truncate">{{ product?.name }}</span>
              <span v-if="thumbnails.length > 1" class="text-xs text-gray-400 tabular-nums shrink-0">
                {{ activeIndex + 1 }} / {{ thumbnails.length }}
              </span>
            </div>

            <div class="flex items-center gap-1.5">
              <UButton
                v-for="scale in [1, 2, 3]"
                :key="scale"
                :label="`${scale}x`"
                size="xs"
                :color="Math.round(zoomScale) === scale ? 'primary' : 'neutral'"
                :variant="Math.round(zoomScale) === scale ? 'solid' : 'ghost'"
                @click="setZoomLevel(scale)"
              />
              <UButton
                icon="i-heroicons-x-mark-20-solid"
                color="neutral"
                variant="ghost"
                aria-label="Close zoom"
                @click="isZoomOpen = false"
              />
            </div>
          </div>

          <div
            class="relative flex-1 overflow-hidden flex items-center justify-center touch-none"
            :class="zoomScale > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'"
            @pointerdown="onPointerDown"
            @pointermove="onPointerMove"
            @pointerup="onPointerUp"
            @pointercancel="onPointerUp"
            @touchstart="onTouchStart"
            @touchmove="onTouchMove"
            @touchend="onTouchEnd"
          >
            <img
              v-if="activeImage?.src"
              :src="activeImage.src"
              :alt="activeImage.alt"
              draggable="false"
              class="max-w-[92vw] max-h-[75vh] object-contain transition-transform duration-150"
              :style="{
                transform: `translate3d(${panX}px, ${panY}px, 0) scale(${zoomScale})`
              }"
              @click="cycleZoom"
            >

            <UButton
              v-if="thumbnails.length > 1"
              icon="i-lucide-chevron-left"
              color="neutral"
              variant="solid"
              square
              class="absolute left-3 sm:left-6 bg-gray-900/80 text-white"
              aria-label="Previous image"
              @click.stop="prevImage"
            />
            <UButton
              v-if="thumbnails.length > 1"
              icon="i-lucide-chevron-right"
              color="neutral"
              variant="solid"
              square
              class="absolute right-3 sm:right-6 bg-gray-900/80 text-white"
              aria-label="Next image"
              @click.stop="nextImage"
            />
          </div>

          <div class="px-4 py-3 border-t border-gray-800 flex items-center justify-between gap-4 shrink-0">
            <p class="text-xs text-gray-400">
              Tap image, double-tap, pinch, or choose 1x/2x/3x to inspect details. Drag to pan when zoomed.
            </p>
            <div v-if="thumbnails.length > 1" class="flex items-center gap-2 overflow-x-auto">
              <button
                v-for="(thumb, idx) in thumbnails"
                :key="thumb.id"
                type="button"
                class="w-10 h-10 rounded border-2 overflow-hidden shrink-0 bg-gray-900"
                :class="activeIndex === idx ? 'border-primary' : 'border-transparent opacity-60 hover:opacity-100'"
                @click="activeIndex = idx; setZoomLevel(1)"
              >
                <img :src="thumb.src!" :alt="thumb.alt" class="w-full h-full object-contain">
              </button>
            </div>
          </div>
        </div>
      </template>
    </UModal>

    <!-- ── PHYSICAL / QUANTITY-ENABLED PRODUCT ADDED POPUP ── -->
    <UModal v-model:open="isQuantityPopupOpen">
      <template #content>
        <UCard class="w-full sm:max-w-md">
          <template #header>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold">
                <UIcon name="i-lucide-check-circle-2" class="w-5 h-5" />
                <span>{{ popupDetails.isIncrement ? 'Cart Quantity Increased' : 'Added to Cart' }}</span>
              </div>
              <UButton color="neutral" variant="ghost" icon="i-heroicons-x-mark-20-solid" @click="isQuantityPopupOpen = false" />
            </div>
          </template>

          <div v-if="product" class="space-y-4">
            <div class="flex items-center gap-4">
              <div class="w-16 h-16 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800 flex items-center justify-center shrink-0 overflow-hidden">
                <img v-if="activeImage?.src" :src="activeImage.src" :alt="product.name" class="w-full h-full object-contain p-1">
                <UIcon v-else name="i-lucide-package" class="w-7 h-7 text-gray-400" />
              </div>
              <div class="min-w-0 flex-1">
                <p class="font-semibold text-gray-900 dark:text-white truncate">{{ popupDetails.productName }}</p>
                <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5 tabular-nums">
                  Unit: {{ formatPrice(popupDetails.unitPrice, popupDetails.currency) }} &times; {{ getItemQuantity(product.id) }}
                </p>
                <p class="text-sm font-bold text-gray-900 dark:text-white mt-1 tabular-nums">
                  Item Subtotal: {{ formatPrice(popupDetails.unitPrice * getItemQuantity(product.id), popupDetails.currency) }}
                </p>
              </div>
            </div>

            <div class="flex items-center justify-between rounded-lg bg-gray-50 dark:bg-gray-800/60 px-4 py-3">
              <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Adjust Quantity</span>
              <div class="inline-flex items-center rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900">
                <button
                  type="button"
                  class="px-3 py-1 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                  @click="updateQuantity(product.id, getItemQuantity(product.id) - 1)"
                >
                  -
                </button>
                <span class="px-3 py-1 text-sm font-semibold tabular-nums text-gray-900 dark:text-white">
                  {{ getItemQuantity(product.id) }}
                </span>
                <button
                  type="button"
                  class="px-3 py-1 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-40"
                  :disabled="maxStock !== null && getItemQuantity(product.id) >= maxStock"
                  @click="updateQuantity(product.id, getItemQuantity(product.id) + 1)"
                >
                  +
                </button>
              </div>
            </div>

            <div class="flex items-center justify-between text-sm pt-1 border-t border-gray-100 dark:border-gray-800">
              <span class="text-gray-600 dark:text-gray-400">Total Cart ({{ cartCount }} items)</span>
              <span class="font-bold text-gray-900 dark:text-white tabular-nums">{{ formatPrice(cartTotal, popupDetails.currency) }}</span>
            </div>
          </div>

          <template #footer>
            <div class="flex flex-col sm:flex-row gap-2.5">
              <UButton
                color="neutral"
                variant="outline"
                class="flex-1 justify-center"
                label="View Cart"
                @click="isQuantityPopupOpen = false; openCart()"
              />
              <UButton
                color="primary"
                class="flex-1 justify-center"
                label="Proceed to Checkout"
                to="/checkout"
                @click="isQuantityPopupOpen = false"
              />
            </div>
          </template>
        </UCard>
      </template>
    </UModal>

    <ModalConfirm
      v-model="isConfirmModalOpen"
      title="Delete Review"
      description="Are you sure you want to delete your review? This action cannot be undone."
      color="error"
      @close="handleModalClose"
    />
  </div>
</template>