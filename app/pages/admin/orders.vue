<script setup lang="ts">
import { ref, computed } from 'vue'

definePageMeta({
  layout: 'admin'
})

const config = useRuntimeConfig()
const toast = useToast()
const { getStoredToken } = useUserSession()

const search = ref('')
const statusFilter = ref('all')
const isUpdating = ref<number | null>(null)

const authHeaders = () => {
  const token = getStoredToken()
  return {
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  }
}

const { data: remoteStats, pending: statsPending, refresh: refreshStats } = useAsyncData('admin-order-stats', async () => {
  return await $fetch(`${config.public.apiBaseUrl}/v1/admin/orders/stats`, {
    headers: authHeaders(),
    credentials: 'include'
  })
}, { server: false, lazy: true, default: () => null })

const { data: remoteOrders, pending: ordersPending, error: ordersError, refresh: refreshOrders } = useAsyncData('admin-orders', async () => {
  const res: any = await $fetch(`${config.public.apiBaseUrl}/v1/admin/orders`, {
    headers: authHeaders(),
    credentials: 'include'
  })
  return Array.isArray(res) ? res : (res?.data || [])
}, { server: false, lazy: true, default: () => [] })

const orders = computed(() => Array.isArray(remoteOrders.value) ? remoteOrders.value : [])

const stats = computed(() => {
  if (remoteStats.value && (remoteStats.value as any).total_orders !== undefined) {
    return remoteStats.value
  }
  const all = orders.value || []
  const paid = all.filter((o: any) => ['paid', 'processing', 'shipped'].includes(o.status))
  const revNgn = paid.filter((o: any) => (o.currency || 'NGN') === 'NGN').reduce((s: number, o: any) => s + Number(o.total_amount || 0), 0)
  const revUsd = paid.filter((o: any) => o.currency === 'USD').reduce((s: number, o: any) => s + Number(o.total_amount || 0), 0)
  return {
    revenue_usd: revUsd,
    revenue_ngn: revNgn,
    total_orders: all.length,
    successful_orders: paid.length,
    cancelled_orders: all.filter((o: any) => o.status === 'cancelled').length,
    refunded_orders: all.filter((o: any) => o.status === 'refunded').length
  }
})

const filteredOrders = computed(() => {
  if (!orders.value || !Array.isArray(orders.value)) return []

  return orders.value.filter((order: any) => {
    const matchesStatus = statusFilter.value === 'all' || order.status === statusFilter.value

    const matchesSearch = !search.value ||
      (order.reference_number || '').toLowerCase().includes(search.value.toLowerCase()) ||
      (order.customer_email || '').toLowerCase().includes(search.value.toLowerCase()) ||
      (order.customer_name || '').toLowerCase().includes(search.value.toLowerCase()) ||
      order.items?.some((item: any) => item.product?.name?.toLowerCase().includes(search.value.toLowerCase()))

    return matchesStatus && matchesSearch
  })
})

const getStatusBadgeColor = (status: string) => {
  switch (status) {
    case 'paid': return 'success'
    case 'processing':
    case 'shipped': return 'info'
    case 'pending': return 'warning'
    case 'cancelled': return 'neutral'
    case 'failed':
    case 'refunded': return 'error'
    default: return 'neutral'
  }
}

const formatPrice = (price: number | string, currency: string) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency || 'NGN' }).format(Number(price || 0))
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const updateOrderStatus = async (orderId: number, newStatus: string) => {
  isUpdating.value = orderId
  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/admin/orders/${orderId}/status`, {
      method: 'PUT',
      headers: authHeaders(),
      credentials: 'include',
      body: { status: newStatus }
    })
    toast.add({ title: 'Status Updated', description: `Order set to ${newStatus.toUpperCase()}.`, color: 'success' })
    await Promise.all([refreshOrders(), refreshStats()])
  } catch (err: any) {
    toast.add({
      title: 'Update Failed',
      description: err.response?._data?.message || 'Could not update status.',
      color: 'error'
    })
  } finally {
    isUpdating.value = null
  }
}

// ==========================================
// ORDER CANCELLATION MODAL
// ==========================================
const isCancelModalOpen = ref(false)
const cancelTargetOrder = ref<any>(null)
const cancelReason = ref('')
const isProcessingCancel = ref(false)

const openCancelModal = (order: any) => {
  cancelTargetOrder.value = order
  cancelReason.value = ''
  isCancelModalOpen.value = true
}

const executeCancelOrder = async () => {
  if (!cancelTargetOrder.value) return
  isProcessingCancel.value = true
  try {
    const res: any = await $fetch(`${config.public.apiBaseUrl}/v1/admin/orders/${cancelTargetOrder.value.id}/cancel`, {
      method: 'POST',
      headers: authHeaders(),
      credentials: 'include',
      body: { reason: cancelReason.value.trim() || 'Cancelled by administrator' }
    })
    toast.add({
      title: 'Order Cancelled',
      description: res?.message || `Order ${cancelTargetOrder.value.reference_number} was cancelled and stock restored.`,
      color: 'success'
    })
    isCancelModalOpen.value = false
    await Promise.all([refreshOrders(), refreshStats()])
  } catch (err: any) {
    toast.add({
      title: 'Cancellation Failed',
      description: err.response?._data?.message || 'Could not cancel this order.',
      color: 'error'
    })
  } finally {
    isProcessingCancel.value = false
  }
}

// ==========================================
// REFUND PROCESSING MODAL
// ==========================================
const isRefundModalOpen = ref(false)
const refundTargetOrder = ref<any>(null)
const refundAmount = ref<number>(0)
const refundReason = ref('')
const processGatewayRefund = ref(true)
const isProcessingRefund = ref(false)

const openRefundModal = (order: any) => {
  refundTargetOrder.value = order
  refundAmount.value = Number(order.total_amount || 0)
  refundReason.value = ''
  processGatewayRefund.value = Boolean(order.payment_gateway)
  isRefundModalOpen.value = true
}

const executeRefundOrder = async () => {
  if (!refundTargetOrder.value) return
  isProcessingRefund.value = true
  try {
    const res: any = await $fetch(`${config.public.apiBaseUrl}/v1/admin/orders/${refundTargetOrder.value.id}/refund`, {
      method: 'POST',
      headers: authHeaders(),
      credentials: 'include',
      body: {
        amount: Number(refundAmount.value || refundTargetOrder.value.total_amount),
        reason: refundReason.value.trim() || 'Refund processed by administrator',
        process_gateway: Boolean(processGatewayRefund.value)
      }
    })
    const gwMsg = res?.gateway_result?.message
    toast.add({
      title: 'Refund Processed',
      description: gwMsg ? `${res?.message} (${gwMsg})` : (res?.message || 'Order refunded successfully.'),
      color: 'success'
    })
    isRefundModalOpen.value = false
    await Promise.all([refreshOrders(), refreshStats()])
  } catch (err: any) {
    toast.add({
      title: 'Refund Failed',
      description: err.response?._data?.message || 'Could not process refund.',
      color: 'error'
    })
  } finally {
    isProcessingRefund.value = false
  }
}

const statusOptions = [
  { label: 'All Statuses', value: 'all' },
  { label: 'Paid', value: 'paid' },
  { label: 'Processing', value: 'processing' },
  { label: 'Shipped', value: 'shipped' },
  { label: 'Pending', value: 'pending' },
  { label: 'Cancelled', value: 'cancelled' },
  { label: 'Refunded', value: 'refunded' },
  { label: 'Failed', value: 'failed' }
]

const overrideActions = (order: any) => [
  [
    { label: 'Mark as Paid', icon: 'i-lucide-check-circle-2', onSelect: () => updateOrderStatus(order.id, 'paid') },
    { label: 'Mark as Processing', icon: 'i-lucide-loader', onSelect: () => updateOrderStatus(order.id, 'processing') },
    { label: 'Mark as Shipped', icon: 'i-lucide-truck', onSelect: () => updateOrderStatus(order.id, 'shipped') },
    { label: 'Mark as Pending', icon: 'i-lucide-clock', onSelect: () => updateOrderStatus(order.id, 'pending') },
    { label: 'Mark as Failed', icon: 'i-lucide-x-circle', onSelect: () => updateOrderStatus(order.id, 'failed') }
  ]
]
</script>

<template>
  <UDashboardPanel id="admin-orders" grow>
    <template #header>
      <UDashboardNavbar title="Orders & Revenue">
        <template #right>
          <UButton label="Refresh Orders" icon="i-lucide-refresh-cw" color="neutral" variant="ghost" :loading="ordersPending" @click="refreshOrders(); refreshStats()" />
        </template>
      </UDashboardNavbar>

      <UDashboardToolbar>
        <template #left>
          <div class="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <UInput
              v-model="search"
              icon="i-lucide-search"
              placeholder="Search ref, email, product..."
              class="w-full sm:w-72"
            />
            <USelect
              v-model="statusFilter"
              :items="statusOptions"
              class="w-full sm:w-44"
            />
          </div>
        </template>
      </UDashboardToolbar>
    </template>

    <template #body>
      <div class="space-y-6">
        <UAlert
          v-if="ordersError"
          icon="i-lucide-alert-triangle"
          color="error"
          variant="subtle"
          title="Unable to Load Orders"
          :description="ordersError.message || 'Could not load orders right now.'"
          :actions="[{ label: 'Retry', onClick: () => { refreshOrders(); refreshStats(); } }]"
        />

        <div v-if="statsPending && !stats" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <USkeleton v-for="i in 4" :key="i" class="h-28 w-full rounded-xl" />
        </div>

        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <UCard>
            <div class="flex items-center gap-4">
              <div class="p-3 bg-green-500/10 rounded-lg shrink-0">
                <UIcon name="i-lucide-dollar-sign" class="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div class="truncate">
                <p class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Net Revenue (USD)</p>
                <p class="text-xl font-bold text-gray-900 dark:text-white truncate mt-1 tabular-nums">{{ formatPrice((stats as any)?.revenue_usd || 0, 'USD') }}</p>
              </div>
            </div>
          </UCard>

          <UCard>
            <div class="flex items-center gap-4">
              <div class="p-3 bg-emerald-500/10 rounded-lg shrink-0">
                <UIcon name="i-lucide-banknote" class="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div class="truncate">
                <p class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Net Revenue (NGN)</p>
                <p class="text-xl font-bold text-gray-900 dark:text-white truncate mt-1 tabular-nums">{{ formatPrice((stats as any)?.revenue_ngn || 0, 'NGN') }}</p>
              </div>
            </div>
          </UCard>

          <UCard>
            <div class="flex items-center gap-4">
              <div class="p-3 bg-primary/10 rounded-lg shrink-0">
                <UIcon name="i-lucide-shopping-cart" class="w-6 h-6 text-primary" />
              </div>
              <div>
                <p class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Active / Paid Orders</p>
                <p class="text-xl font-bold text-gray-900 dark:text-white mt-1 tabular-nums">
                  {{ (stats as any)?.successful_orders || 0 }}
                  <span class="text-xs font-normal text-gray-500">/ {{ (stats as any)?.total_orders || 0 }}</span>
                </p>
              </div>
            </div>
          </UCard>

          <UCard>
            <div class="flex items-center gap-4">
              <div class="p-3 bg-rose-500/10 rounded-lg shrink-0">
                <UIcon name="i-lucide-rotate-ccw" class="w-6 h-6 text-rose-600 dark:text-rose-400" />
              </div>
              <div>
                <p class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Cancelled &amp; Refunded</p>
                <p class="text-xl font-bold text-gray-900 dark:text-white mt-1 tabular-nums">
                  {{ ((stats as any)?.cancelled_orders || 0) }} / {{ ((stats as any)?.refunded_orders || 0) }}
                </p>
              </div>
            </div>
          </UCard>
        </div>

        <div v-if="ordersPending && (!orders || orders.length === 0)" class="space-y-4">
          <USkeleton v-for="i in 5" :key="i" class="h-24 w-full rounded-xl" />
        </div>

        <div v-else-if="!filteredOrders.length" class="flex flex-col items-center justify-center py-20 px-4 text-center bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-dashed border-gray-300 dark:border-gray-800">
          <UIcon name="i-lucide-inbox" class="w-12 h-12 text-gray-400 mb-3" />
          <h3 class="text-base font-semibold text-gray-900 dark:text-white">No Orders Matching Filter</h3>
          <p class="text-sm text-gray-500 mt-1">Try resetting your search query or selecting a different status filter.</p>
          <UButton label="Reset Filters" color="neutral" variant="outline" class="mt-4" @click="search = ''; statusFilter = 'all'" />
        </div>

        <div v-else class="space-y-4">
          <UCard
            v-for="order in filteredOrders"
            :key="order.id"
          >
            <div class="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
              <div class="space-y-3 flex-1">
                <div class="flex flex-wrap items-center gap-3">
                  <span class="font-mono text-xs font-bold bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 px-2.5 py-1 rounded">
                    {{ order.reference_number }}
                  </span>
                  <UBadge :color="getStatusBadgeColor(order.status)" variant="subtle" class="uppercase font-bold text-xs tracking-wider">
                    {{ order.status }}
                  </UBadge>
                  <span v-if="order.payment_gateway" class="text-xs uppercase font-medium text-gray-500 dark:text-gray-400">
                    via {{ order.payment_gateway }}
                  </span>
                  <span class="text-xs text-gray-500 dark:text-gray-400">
                    {{ formatDate(order.created_at) }}
                  </span>
                </div>

                <div class="flex items-center flex-wrap gap-2 text-sm text-gray-900 dark:text-white">
                  <UIcon name="i-lucide-user" class="w-4 h-4 text-gray-400 shrink-0" />
                  <span class="font-semibold">{{ order.customer_name || 'Unknown Customer' }}</span>
                  <span class="text-gray-400">&bull;</span>
                  <span class="text-gray-600 dark:text-gray-400 font-mono text-xs">{{ order.customer_email || 'No email associated' }}</span>
                </div>

                <div class="bg-gray-50 dark:bg-gray-800/40 rounded-lg p-3 space-y-1.5 border border-gray-100 dark:border-gray-800/60">
                  <div v-for="item in order.items" :key="item.id" class="flex items-center justify-between text-xs sm:text-sm">
                    <div class="flex items-center gap-2 truncate pr-4">
                      <UIcon :name="item.product?.type === 'hardware' ? 'i-lucide-cpu' : 'i-lucide-file-text'" class="w-4 h-4 text-primary shrink-0" />
                      <span class="font-medium text-gray-800 dark:text-gray-200 truncate">{{ item.product?.name || 'Deleted Product' }}</span>
                      <span class="text-gray-400">x{{ item.quantity }}</span>
                    </div>
                    <span class="font-mono text-gray-600 dark:text-gray-400 shrink-0">
                      {{ formatPrice(item.subtotal, order.currency) }}
                    </span>
                  </div>
                </div>

                <!-- Cancellation / Refund Audit Trail -->
                <div
                  v-if="order.status === 'cancelled' || order.status === 'refunded'"
                  class="rounded-lg px-3 py-2 text-xs space-y-1 border"
                  :class="order.status === 'refunded' ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300' : 'bg-gray-100/70 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300'"
                >
                  <p v-if="order.status === 'refunded'" class="font-semibold">
                    Refunded {{ formatPrice(order.refund_amount || order.total_amount, order.currency) }}
                    <span v-if="order.refund_reference" class="font-mono font-normal">({{ order.refund_reference }})</span>
                  </p>
                  <p v-if="order.refund_reason">Reason: {{ order.refund_reason }}</p>
                  <p v-if="order.cancelled_reason">Cancelled Reason: {{ order.cancelled_reason }}</p>
                </div>
              </div>

              <div class="flex flex-col items-start lg:items-end justify-between gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 border-gray-100 dark:border-gray-800 shrink-0">
                <div class="text-left lg:text-right">
                  <p class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-semibold">Order Total</p>
                  <p class="text-xl font-black text-gray-900 dark:text-white font-mono mt-0.5 tabular-nums">
                    {{ formatPrice(order.total_amount, order.currency) }}
                  </p>
                </div>

                <div class="flex flex-wrap items-center gap-2">
                  <UButton
                    v-if="order.status !== 'cancelled' && order.status !== 'refunded'"
                    label="Cancel"
                    icon="i-lucide-ban"
                    color="neutral"
                    variant="soft"
                    size="sm"
                    @click="openCancelModal(order)"
                  />

                  <UButton
                    v-if="order.status !== 'refunded' && ['paid', 'processing', 'shipped', 'cancelled'].includes(order.status)"
                    label="Refund"
                    icon="i-lucide-rotate-ccw"
                    color="error"
                    variant="soft"
                    size="sm"
                    @click="openRefundModal(order)"
                  />

                  <UDropdownMenu :items="overrideActions(order)">
                    <UButton
                      label="Status"
                      icon="i-lucide-shield-alert"
                      color="neutral"
                      variant="outline"
                      size="sm"
                      :loading="isUpdating === order.id"
                      trailing-icon="i-lucide-chevron-down"
                    />
                  </UDropdownMenu>
                </div>
              </div>
            </div>
          </UCard>
        </div>
      </div>
    </template>

    <!-- Cancel Order Modal -->
    <UModal v-model:open="isCancelModalOpen">
      <template #content>
        <UCard class="w-full sm:max-w-md">
          <template #header>
            <div class="flex items-center justify-between">
              <h3 class="text-base font-semibold text-gray-900 dark:text-white">
                Cancel Order {{ cancelTargetOrder?.reference_number }}
              </h3>
              <UButton color="neutral" variant="ghost" icon="i-heroicons-x-mark-20-solid" @click="isCancelModalOpen = false" />
            </div>
          </template>

          <div class="space-y-4">
            <p class="text-sm text-gray-600 dark:text-gray-400">
              Cancelling this order marks it as <strong class="text-gray-900 dark:text-white">Cancelled</strong> and automatically restores tracked inventory stock.
            </p>
            <UFormField label="Cancellation Reason">
              <UTextarea v-model="cancelReason" :rows="3" placeholder="Customer requested cancellation, duplicate order, etc." class="w-full" />
            </UFormField>
          </div>

          <template #footer>
            <div class="flex justify-end gap-2">
              <UButton color="neutral" variant="ghost" label="Keep Order" @click="isCancelModalOpen = false" />
              <UButton color="error" label="Confirm Cancel" :loading="isProcessingCancel" @click="executeCancelOrder" />
            </div>
          </template>
        </UCard>
      </template>
    </UModal>

    <!-- Process Refund Modal -->
    <UModal v-model:open="isRefundModalOpen">
      <template #content>
        <UCard class="w-full sm:max-w-md">
          <template #header>
            <div class="flex items-center justify-between">
              <h3 class="text-base font-semibold text-rose-600 dark:text-rose-400">
                Process Refund &mdash; {{ refundTargetOrder?.reference_number }}
              </h3>
              <UButton color="neutral" variant="ghost" icon="i-heroicons-x-mark-20-solid" @click="isRefundModalOpen = false" />
            </div>
          </template>

          <div v-if="refundTargetOrder" class="space-y-4">
            <div class="rounded-lg bg-gray-50 dark:bg-gray-800/60 p-3 text-xs space-y-1">
              <p>Customer: <strong>{{ refundTargetOrder.customer_name }}</strong> ({{ refundTargetOrder.customer_email }})</p>
              <p>Order Total: <strong class="font-mono">{{ formatPrice(refundTargetOrder.total_amount, refundTargetOrder.currency) }}</strong></p>
              <p v-if="refundTargetOrder.payment_gateway">Payment Gateway: <strong class="uppercase">{{ refundTargetOrder.payment_gateway }}</strong></p>
            </div>

            <UFormField :label="`Refund Amount (${refundTargetOrder.currency})`" description="Full order amount is prefilled. Edit for partial refund.">
              <UInput
                v-model.number="refundAmount"
                type="number"
                step="0.01"
                min="0.01"
                :max="Number(refundTargetOrder.total_amount)"
                class="w-full"
              />
            </UFormField>

            <UFormField label="Refund Reason">
              <UTextarea v-model="refundReason" :rows="3" placeholder="Add a short note explaining the reason for this refund..." class="w-full" />
            </UFormField>

            <UCheckbox
              v-if="refundTargetOrder.payment_gateway"
              v-model="processGatewayRefund"
              :label="`Attempt automated refund on ${refundTargetOrder.payment_gateway.toUpperCase()}`"
            />
          </div>

          <template #footer>
            <div class="flex justify-end gap-2">
              <UButton color="neutral" variant="ghost" label="Close" @click="isRefundModalOpen = false" />
              <UButton color="error" label="Issue Refund" icon="i-lucide-rotate-ccw" :loading="isProcessingRefund" @click="executeRefundOrder" />
            </div>
          </template>
        </UCard>
      </template>
    </UModal>
  </UDashboardPanel>
</template>
