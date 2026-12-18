<script setup lang="ts">
import { ref, computed } from 'vue'

definePageMeta({
  layout: 'dashboard'
})

const config = useRuntimeConfig()
const toast = useToast()
const search = ref('')
const isDownloading = ref<number | null>(null)
const { getStoredToken } = useUserSession()

const { data: remoteOrders, pending, error, refresh } = useAsyncData('user-orders', async () => {
  const token = getStoredToken()
  const res: any = await $fetch(`${config.public.apiBaseUrl}/v1/orders`, {
    headers: {
      'Accept': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    },
    credentials: 'include'
  })
  return Array.isArray(res) ? res : (res?.data || [])
}, { server: false, lazy: true, default: () => [] })

const orders = computed(() => Array.isArray(remoteOrders.value) ? remoteOrders.value : [])

const filteredOrders = computed(() => {
  if (!orders.value) return []
  if (!search.value) return orders.value
  return orders.value.filter((order: any) =>
    (order.reference_number || '').toLowerCase().includes(search.value.toLowerCase()) ||
    order.items?.some((item: any) => (item.product?.name || '').toLowerCase().includes(search.value.toLowerCase()))
  )
})

const formatPrice = (price: number | string, currency: string) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency || 'USD' }).format(Number(price))
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

const downloadAsset = async (productId: number) => {
  isDownloading.value = productId
  try {
    const token = getStoredToken()

    const response: any = await $fetch(`${config.public.apiBaseUrl}/v1/storage/secure-link`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      },
      credentials: 'include',
      body: { product_id: productId }
    })

    if (response.status === 'success' && response.download_url) {
      window.open(response.download_url, '_blank')
    }
  } catch (err: any) {
    toast.add({
      title: 'Download Unavailable',
      description: err.response?._data?.message || 'Unable to start your download right now. Please try again.',
      color: 'error'
    })
  } finally {
    isDownloading.value = null
  }
}
</script>

<template>
  <UDashboardPanel id="orders">
    <template #header>
      <UDashboardNavbar title="My Orders & Downloads">
        <template #right>
          <UserNotificationsSlideover />
          <UserMenu collapsed />
        </template>
      </UDashboardNavbar>

      <UDashboardToolbar>
        <template #left>
          <UInput v-model="search" icon="i-lucide-search" placeholder="Search orders..." class="w-full sm:w-64" />
        </template>
      </UDashboardToolbar>
    </template>

    <template #body>
      <UAlert
        v-if="error"
        icon="i-lucide-alert-triangle"
        color="error"
        variant="subtle"
        title="Unable to Load Orders"
        :description="error.message || 'Could not load your orders right now. Please try again.'"
        :actions="[{ label: 'Retry', onClick: () => refresh() }]"
        class="mb-6"
      />

      <div v-if="pending" class="space-y-4">
        <USkeleton v-for="i in 3" :key="i" class="h-40 w-full rounded-xl" />
      </div>

      <div v-else-if="!filteredOrders.length" class="flex flex-col items-center justify-center py-20 px-4 text-center">
        <UIcon name="i-lucide-inbox" class="w-12 h-12 text-muted mb-4" />
        <h3 class="text-lg font-medium text-highlighted">No Orders Found</h3>
        <p class="text-muted mt-1">You haven't made any purchases yet.</p>
        <UButton to="/products" color="neutral" class="mt-6">Browse Store</UButton>
      </div>

      <div v-else class="space-y-6 max-w-5xl mx-auto w-full">
        <UCard
          v-for="order in filteredOrders"
          :key="order.id"
          :ui="{ body: { padding: 'p-0 sm:p-0' } }"
          variant="subtle"
        >
          <div class="bg-elevated/50 border-b border-default px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div class="flex flex-wrap items-center gap-x-6 gap-y-2">
              <div>
                <p class="text-xs font-medium text-muted uppercase tracking-wider">Date Placed</p>
                <p class="text-sm font-medium text-highlighted mt-1">{{ formatDate(order.created_at) }}</p>
              </div>
              <div>
                <p class="text-xs font-medium text-muted uppercase tracking-wider">Total</p>
                <p class="text-sm font-medium text-highlighted mt-1">{{ formatPrice(order.total_amount, order.currency) }}</p>
              </div>
              <div>
                <p class="text-xs font-medium text-muted uppercase tracking-wider">Order Ref</p>
                <p class="text-sm font-mono text-highlighted mt-1">{{ order.reference_number }}</p>
              </div>
            </div>
            <UBadge
              :color="order.status === 'paid' || order.status === 'shipped' ? 'success' : (order.status === 'refunded' || order.status === 'failed' ? 'error' : (order.status === 'cancelled' ? 'neutral' : 'warning'))"
              variant="subtle"
              class="uppercase"
            >
              {{ order.status }}
            </UBadge>
          </div>

          <div
            v-if="order.status === 'refunded' || order.status === 'cancelled'"
            class="px-4 sm:px-6 py-2.5 text-xs border-b border-default bg-elevated/30 text-muted"
          >
            <span v-if="order.status === 'refunded'">
              Refunded {{ formatPrice(order.refund_amount || order.total_amount, order.currency) }}
              <template v-if="order.refund_reason"> &mdash; {{ order.refund_reason }}</template>
            </span>
            <span v-else-if="order.status === 'cancelled'">
              Order Cancelled
              <template v-if="order.cancelled_reason"> &mdash; {{ order.cancelled_reason }}</template>
            </span>
          </div>

          <ul class="divide-y divide-default">
            <li v-for="item in order.items" :key="item.id" class="px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div class="flex items-start gap-4">
                <div>
                  <h4 class="text-base font-semibold text-highlighted">{{ item.product?.name || 'Product' }}</h4>
                  <div class="mt-1 flex items-center gap-2 text-sm text-muted">
                    <span class="capitalize">{{ (item.product?.type || 'digital').replace('_', ' ') }}</span>
                    <span>&bull;</span>
                    <span>Qty: {{ item.quantity }}</span>
                  </div>
                </div>
              </div>

              <div class="shrink-0 flex flex-col items-end">
                <UButton
                  v-if="order.status === 'paid' && item.product?.type !== 'hardware'"
                  icon="i-lucide-download"
                  color="primary"
                  :loading="isDownloading === item.product?.id"
                  @click="downloadAsset(item.product.id)"
                >
                  Download Asset
                </UButton>
              </div>
            </li>
          </ul>
        </UCard>
      </div>
    </template>
  </UDashboardPanel>
</template>
