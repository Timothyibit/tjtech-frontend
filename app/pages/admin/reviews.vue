<script setup lang="ts">
import { ref, computed } from 'vue'

definePageMeta({
  layout: 'admin'
})

const config = useRuntimeConfig()
const toast = useToast()
const { getStoredToken } = useUserSession()

const search = ref('')
const ratingFilter = ref<string>('all')
const productFilter = ref<string>('all')

const authHeaders = () => {
  const token = getStoredToken()
  return {
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  }
}

const { data: remoteData, pending, error, refresh } = useAsyncData('admin-reviews', async () => {
  return await $fetch(`${config.public.apiBaseUrl}/v1/admin/reviews`, {
    headers: authHeaders(),
    credentials: 'include'
  })
}, { server: false, lazy: true, default: () => null })

const stats = computed(() => (remoteData.value as any)?.stats || {
  total_reviews: 0,
  average_rating: 0,
  verified_reviews_count: 0,
  helpful_votes_total: 0,
  five_star_count: 0,
  rating_distribution: [],
  top_reviewed_products: []
})

const allReviews = computed<any[]>(() => {
  const list = (remoteData.value as any)?.reviews
  return Array.isArray(list) ? list : []
})

const productOptions = computed(() => {
  const uniqueMap = new Map<string, string>()
  allReviews.value.forEach((r) => {
    if (r.product?.id && r.product?.name) {
      uniqueMap.set(String(r.product.id), r.product.name)
    }
  })
  return [
    { label: 'All Products', value: 'all' },
    ...Array.from(uniqueMap.entries()).map(([value, label]) => ({ label, value }))
  ]
})

const ratingOptions = [
  { label: 'All Ratings', value: 'all' },
  { label: '5 Stars', value: '5' },
  { label: '4 Stars', value: '4' },
  { label: '3 Stars', value: '3' },
  { label: '2 Stars', value: '2' },
  { label: '1 Star', value: '1' }
]

const filteredReviews = computed(() => {
  return allReviews.value.filter((r) => {
    if (ratingFilter.value !== 'all' && String(r.rating) !== ratingFilter.value) return false
    if (productFilter.value !== 'all' && String(r.product_id) !== productFilter.value) return false
    if (search.value.trim()) {
      const q = search.value.toLowerCase().trim()
      const hay = `${r.comment || ''} ${r.user?.name || ''} ${r.user?.email || ''} ${r.product?.name || ''}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
})

// Reply modal
const isReplyModalOpen = ref(false)
const activeReplyReview = ref<any>(null)
const replyDraft = ref('')
const isSavingReply = ref(false)

const openReplyModal = (review: any) => {
  activeReplyReview.value = review
  replyDraft.value = review.admin_reply || ''
  isReplyModalOpen.value = true
}

const saveAdminReply = async () => {
  if (!activeReplyReview.value) return
  isSavingReply.value = true
  try {
    const res: any = await $fetch(`${config.public.apiBaseUrl}/v1/admin/reviews/${activeReplyReview.value.id}/reply`, {
      method: 'POST',
      headers: authHeaders(),
      credentials: 'include',
      body: { admin_reply: replyDraft.value.trim() }
    })
    toast.add({ title: 'Response Saved', description: res?.message || 'Admin response updated.', color: 'success' })
    isReplyModalOpen.value = false
    await refresh()
  } catch (err: any) {
    toast.add({
      title: 'Failed to Save Reply',
      description: err.response?._data?.message || 'Could not update review reply.',
      color: 'error'
    })
  } finally {
    isSavingReply.value = false
  }
}

// Delete review modal
const isDeleteModalOpen = ref(false)
const deleteTargetReview = ref<any>(null)
const isDeleting = ref(false)

const promptDeleteReview = (review: any) => {
  deleteTargetReview.value = review
  isDeleteModalOpen.value = true
}

const confirmDeleteReview = async () => {
  if (!deleteTargetReview.value) return
  isDeleting.value = true
  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/admin/reviews/${deleteTargetReview.value.id}`, {
      method: 'DELETE',
      headers: authHeaders(),
      credentials: 'include'
    })
    toast.add({ title: 'Review Deleted', description: 'Review permanently removed.', color: 'success' })
    isDeleteModalOpen.value = false
    await refresh()
  } catch (err: any) {
    toast.add({
      title: 'Delete Failed',
      description: err.response?._data?.message || 'Could not remove review.',
      color: 'error'
    })
  } finally {
    isDeleting.value = false
    deleteTargetReview.value = null
  }
}
</script>

<template>
  <UDashboardPanel id="admin-reviews" grow>
    <template #header>
      <UDashboardNavbar title="Product Reviews & Ratings">
        <template #right>
          <UButton label="Refresh" icon="i-lucide-refresh-cw" color="neutral" variant="ghost" :loading="pending" @click="refresh()" />
        </template>
      </UDashboardNavbar>

      <UDashboardToolbar>
        <template #left>
          <div class="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <UInput
              v-model="search"
              icon="i-lucide-search"
              placeholder="Search customer, product, text..."
              class="w-full sm:w-64"
            />
            <USelect v-model="ratingFilter" :items="ratingOptions" class="w-36" />
            <USelect v-model="productFilter" :items="productOptions" class="w-48" />
          </div>
        </template>
      </UDashboardToolbar>
    </template>

    <template #body>
      <div class="space-y-6">
        <UAlert
          v-if="error"
          icon="i-lucide-alert-triangle"
          color="error"
          variant="subtle"
          title="Unable to Load Reviews"
          :description="error.message || 'Could not fetch review statistics from backend.'"
          :actions="[{ label: 'Retry', onClick: () => refresh() }]"
        />

        <!-- 4 Summary KPI Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <UCard>
            <div class="flex items-center gap-4">
              <div class="p-3 rounded-lg bg-amber-500/10 text-amber-500 shrink-0">
                <UIcon name="i-lucide-star" class="w-6 h-6" />
              </div>
              <div>
                <p class="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Platform Rating</p>
                <p class="text-2xl font-bold text-gray-900 dark:text-white mt-0.5 tabular-nums">
                  {{ stats.average_rating || 0 }} <span class="text-sm font-normal text-gray-400">/ 5.0</span>
                </p>
              </div>
            </div>
          </UCard>

          <UCard>
            <div class="flex items-center gap-4">
              <div class="p-3 rounded-lg bg-primary/10 text-primary shrink-0">
                <UIcon name="i-lucide-message-square-quote" class="w-6 h-6" />
              </div>
              <div>
                <p class="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Total Reviews</p>
                <p class="text-2xl font-bold text-gray-900 dark:text-white mt-0.5 tabular-nums">{{ stats.total_reviews || 0 }}</p>
              </div>
            </div>
          </UCard>

          <UCard>
            <div class="flex items-center gap-4">
              <div class="p-3 rounded-lg bg-emerald-500/10 text-emerald-500 shrink-0">
                <UIcon name="i-lucide-badge-check" class="w-6 h-6" />
              </div>
              <div>
                <p class="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Verified Buyers</p>
                <p class="text-2xl font-bold text-gray-900 dark:text-white mt-0.5 tabular-nums">{{ stats.verified_reviews_count || 0 }}</p>
              </div>
            </div>
          </UCard>

          <UCard>
            <div class="flex items-center gap-4">
              <div class="p-3 rounded-lg bg-blue-500/10 text-blue-500 shrink-0">
                <UIcon name="i-lucide-thumbs-up" class="w-6 h-6" />
              </div>
              <div>
                <p class="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Helpful Votes</p>
                <p class="text-2xl font-bold text-gray-900 dark:text-white mt-0.5 tabular-nums">{{ stats.helpful_votes_total || 0 }}</p>
              </div>
            </div>
          </UCard>
        </div>

        <!-- Rating Distribution & Top Reviewed Products -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <UCard class="lg:col-span-4">
            <template #header>
              <h3 class="text-sm font-semibold text-gray-900 dark:text-white">Rating Distribution</h3>
            </template>
            <div class="space-y-3">
              <div v-for="bucket in stats.rating_distribution" :key="bucket.star" class="flex items-center gap-3 text-xs">
                <span class="w-12 font-medium text-gray-700 dark:text-gray-300 shrink-0">{{ bucket.star }} star</span>
                <div class="flex-1 h-2.5 bg-gray-200 dark:bg-gray-800 rounded overflow-hidden">
                  <div class="h-full bg-amber-400 rounded transition-all duration-500" :style="{ width: `${bucket.percentage}%` }" />
                </div>
                <span class="w-14 text-right text-gray-500 tabular-nums">{{ bucket.count }} ({{ bucket.percentage }}%)</span>
              </div>
              <p v-if="!stats.rating_distribution?.length" class="text-xs text-gray-500">No rating data yet.</p>
            </div>
          </UCard>

          <UCard class="lg:col-span-8">
            <template #header>
              <h3 class="text-sm font-semibold text-gray-900 dark:text-white">Product Review Breakdown</h3>
            </template>
            <div v-if="!stats.top_reviewed_products?.length" class="text-sm text-gray-500 py-4 text-center">
              No product reviews recorded yet.
            </div>
            <div v-else class="overflow-x-auto">
              <table class="w-full text-sm">
                <thead>
                  <tr class="text-left text-xs uppercase text-gray-500 border-b border-gray-200 dark:border-gray-800">
                    <th class="pb-2 font-semibold">Product</th>
                    <th class="pb-2 font-semibold">Avg Rating</th>
                    <th class="pb-2 font-semibold">Reviews</th>
                    <th class="pb-2 font-semibold">5-Star</th>
                    <th class="pb-2 font-semibold text-right">Helpful Votes</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
                  <tr v-for="item in stats.top_reviewed_products" :key="item.id">
                    <td class="py-2.5 pr-4">
                      <NuxtLink :to="`/products/${item.slug || item.id}`" class="font-medium text-gray-900 dark:text-white hover:text-primary">
                        {{ item.name }}
                      </NuxtLink>
                    </td>
                    <td class="py-2.5 pr-4 tabular-nums font-medium">
                      <span class="inline-flex items-center gap-1">
                        <UIcon name="i-heroicons-star-solid" class="w-4 h-4 text-amber-400" />
                        {{ item.average_rating }}
                      </span>
                    </td>
                    <td class="py-2.5 pr-4 tabular-nums">{{ item.reviews_count }}</td>
                    <td class="py-2.5 pr-4 tabular-nums">{{ item.five_star_count }}</td>
                    <td class="py-2.5 text-right tabular-nums">{{ item.helpful_votes }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </UCard>
        </div>

        <!-- Reviews List -->
        <div v-if="pending && allReviews.length === 0" class="space-y-4">
          <USkeleton v-for="i in 3" :key="i" class="h-32 w-full rounded-xl" />
        </div>

        <div v-else-if="!filteredReviews.length" class="text-center py-16 rounded-xl border border-dashed border-gray-300 dark:border-gray-800 text-gray-500">
          No customer reviews match your current filters.
        </div>

        <div v-else class="space-y-4">
          <UCard v-for="review in filteredReviews" :key="review.id">
            <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div class="space-y-2 flex-1 min-w-0">
                <div class="flex flex-wrap items-center gap-2 text-sm">
                  <span class="font-semibold text-gray-900 dark:text-white">{{ review.user?.name || 'Customer' }}</span>
                  <span class="text-xs text-gray-500">{{ review.user?.email }}</span>
                  <span v-if="review.is_verified_purchase" class="text-xs text-emerald-600 dark:text-emerald-400 font-medium inline-flex items-center gap-1">
                    <UIcon name="i-lucide-badge-check" class="w-3.5 h-3.5" />
                    Verified Buyer
                  </span>
                  <span class="text-xs text-gray-400">&bull; {{ new Date(review.created_at).toLocaleDateString() }}</span>
                </div>

                <div class="flex items-center gap-3">
                  <div class="flex items-center text-amber-400">
                    <UIcon v-for="i in 5" :key="i" :name="i <= review.rating ? 'i-heroicons-star-solid' : 'i-heroicons-star'" class="w-4 h-4" />
                  </div>
                  <NuxtLink
                    v-if="review.product"
                    :to="`/products/${review.product.slug || review.product.id}`"
                    class="text-xs font-medium text-primary hover:underline"
                  >
                    {{ review.product.name }}
                  </NuxtLink>
                </div>

                <p class="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{{ review.comment }}</p>

                <div v-if="review.admin_reply" class="mt-2 p-3 rounded-lg bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 text-xs">
                  <p class="font-semibold text-primary">Official Response:</p>
                  <p class="text-gray-700 dark:text-gray-300 mt-0.5">{{ review.admin_reply }}</p>
                </div>

                <div class="flex items-center gap-4 text-xs text-gray-500 pt-1">
                  <span>Helpful: {{ review.helpful_count ?? 0 }}</span>
                  <span>Not Helpful: {{ review.not_helpful_count ?? 0 }}</span>
                </div>
              </div>

              <div class="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                <UButton
                  :label="review.admin_reply ? 'Edit Reply' : 'Reply'"
                  icon="i-lucide-reply"
                  size="xs"
                  color="neutral"
                  variant="outline"
                  @click="openReplyModal(review)"
                />
                <UButton
                  label="Delete"
                  icon="i-lucide-trash-2"
                  size="xs"
                  color="error"
                  variant="soft"
                  @click="promptDeleteReview(review)"
                />
              </div>
            </div>
          </UCard>
        </div>
      </div>
    </template>

    <!-- Admin Reply Modal -->
    <UModal v-model:open="isReplyModalOpen">
      <template #content>
        <UCard class="w-full sm:max-w-md">
          <template #header>
            <div class="flex items-center justify-between">
              <h3 class="text-base font-semibold text-gray-900 dark:text-white">Respond to Review</h3>
              <UButton color="neutral" variant="ghost" icon="i-heroicons-x-mark-20-solid" @click="isReplyModalOpen = false" />
            </div>
          </template>
          <div class="space-y-3">
            <p class="text-xs text-gray-500 dark:text-gray-400">
              Your response appears publicly beneath {{ activeReplyReview?.user?.name }}'s review on the product page.
            </p>
            <UTextarea v-model="replyDraft" :rows="4" placeholder="Write an official response..." class="w-full" />
          </div>
          <template #footer>
            <div class="flex justify-end gap-2">
              <UButton color="neutral" variant="ghost" label="Cancel" @click="isReplyModalOpen = false" />
              <UButton color="primary" label="Publish Reply" :loading="isSavingReply" @click="saveAdminReply" />
            </div>
          </template>
        </UCard>
      </template>
    </UModal>

    <!-- Delete Confirmation Modal -->
    <UModal v-model:open="isDeleteModalOpen">
      <template #content>
        <UCard class="w-full sm:max-w-md">
          <template #header>
            <h3 class="text-base font-semibold text-rose-600 dark:text-rose-400">Delete Customer Review</h3>
          </template>
          <p class="text-sm text-gray-600 dark:text-gray-400">
            Are you sure you want to permanently remove this review? Product average ratings will recalculate immediately.
          </p>
          <template #footer>
            <div class="flex justify-end gap-2">
              <UButton color="neutral" variant="ghost" label="Cancel" @click="isDeleteModalOpen = false" />
              <UButton color="error" label="Delete Review" :loading="isDeleting" @click="confirmDeleteReview" />
            </div>
          </template>
        </UCard>
      </template>
    </UModal>
  </UDashboardPanel>
</template>
