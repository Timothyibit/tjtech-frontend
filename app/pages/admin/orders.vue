<script setup lang="ts">
import { ref, computed } from 'vue'

definePageMeta({
  layout: 'admin'
})

const config = useRuntimeConfig()
const toast = useToast()

const search = ref('')
const statusFilter = ref('all')
const isUpdating = ref<number | null>(null)
const { localOrders } = useTjStoreData()

// 1. Removed 'await' and added 'lazy: true'. This allows the page to load instantly!
const { data: remoteStats, pending: statsPending, refresh: refreshStats } = useAsyncData('admin-order-stats', async () => {
  return await $fetch(`${config.public.apiBaseUrl}/v1/admin/orders/stats`).catch(() => null)
}, { server: false, lazy: true, default: () => null })

const { data: remoteOrders, pending: ordersPending, refresh: refreshOrders } = useAsyncData('admin-orders', async () => {
  const res: any = await $fetch(`${config.public.apiBaseUrl}/v1/admin/orders`).catch(() => [])
  return Array.isArray(res) ? res : (res?.data || [])
}, { server: false, lazy: true, default: () => [] })

const orders = computed(() => {
  const remote = Array.isArray(remoteOrders.value) ? remoteOrders.value : []
  const remoteRefs = new Set(remote.map((o: any) => o.reference_number))
  const local = (localOrders.value || []).filter((o: any) => !remoteRefs.has(o.reference_number))
  return [...local, ...remote]
})

const stats = computed(() => {
  if (remoteStats.value && (remoteStats.value as any).total_orders > 0) {
    return remoteStats.value
  }
  const all = orders.value || []
  const paid = all.filter((o: any) => o.status === 'paid' || o.status === 'shipped')
  const revNgn = paid.filter((o: any) => (o.currency || 'NGN') === 'NGN').reduce((s: number, o: any) => s + Number(o.total_amount || 0), 0)
  const revUsd = paid.filter((o: any) => o.currency === 'USD').reduce((s: number, o: any) => s + Number(o.total_amount || 0), 0)
  return {
    revenue_usd: revUsd,
    revenue_ngn: revNgn,
    total_orders: all.length,
    successful_orders: paid.length
  }
})

const filteredOrders = computed(() => {
  if (!orders.value || !Array.isArray(orders.value)) return []
  
  return orders.value.filter((order: any) => {
    const matchesStatus = statusFilter.value === 'all' || order.status === statusFilter.value
    
    const matchesSearch = !search.value || 
      order.reference_number.toLowerCase().includes(search.value.toLowerCase()) ||
      (order.customer_email || '').toLowerCase().includes(search.value.toLowerCase()) ||
      (order.customer_name || '').toLowerCase().includes(search.value.toLowerCase()) ||
      order.items?.some((item: any) => item.product?.name?.toLowerCase().includes(search.value.toLowerCase()))

    return matchesStatus && matchesSearch
  })
})

const getStatusBadgeColor = (status: string) => {
  switch (status) {
    case 'paid': return 'success'
    case 'shipped': return 'info'
    case 'pending': return 'warning'
    case 'failed':
    case 'refunded': return 'error'
    default: return 'neutral'
  }
}

const formatPrice = (price: number | string, currency: string) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency || 'USD' }).format(Number(price || 0))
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
      body: { status: newStatus }
    })
    toast.add({ title: 'Status Updated', description: `Order set to ${newStatus.toUpperCase()}.`, color: 'success' })
    
    // Refresh both the list AND the revenue stats silently in the background
    refreshOrders()
    refreshStats()
  } catch (error: any) {
    toast.add({ title: 'Update Failed', description: error.response?._data?.message || 'Could not update status.', color: 'error' })
  } finally {
    isUpdating.value = null
  }
}

const statusOptions = [
  { label: 'All Statuses', value: 'all' },
  { label: 'Paid', value: 'paid' },
  { label: 'Pending', value: 'pending' },
  { label: 'Shipped', value: 'shipped' },
  { label: 'Failed', value: 'failed' },
  { label: 'Refunded', value: 'refunded' }
]

const overrideActions = (orderId: number) => [
  [{ label: 'Mark as Paid', icon: 'i-lucide-check-circle-2', onSelect: () => updateOrderStatus(orderId, 'paid') }],
  [{ label: 'Mark as Shipped', icon: 'i-lucide-truck', onSelect: () => updateOrderStatus(orderId, 'shipped') }],
  [{ label: 'Mark as Pending', icon: 'i-lucide-clock', onSelect: () => updateOrderStatus(orderId, 'pending') }],
  [{ label: 'Mark as Refunded', icon: 'i-lucide-rotate-ccw', onSelect: () => updateOrderStatus(orderId, 'refunded') }],
  [{ label: 'Mark as Failed', icon: 'i-lucide-x-circle', onSelect: () => updateOrderStatus(orderId, 'failed') }]
]
</script>

<template>
  <UDashboardPanel id="admin-orders" grow>
    
    <template #header>
      <UDashboardNavbar  title="Orders & Revenue">
        <template #right>
          <UButton label="Refresh Ledger" icon="i-lucide-refresh-cw" color="neutral" variant="ghost" :loading="ordersPending" @click="refreshOrders" />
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
        
        <!-- KPI Revenue Summary Grid -->
        <!-- Skeletons will only show if stats are currently null -->
        <div v-if="statsPending && !stats" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <USkeleton v-for="i in 4" :key="i" class="h-28 w-full rounded-xl" />
        </div>

        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <UCard :ui="{ ring: 'ring-1 ring-gray-200 dark:ring-gray-800', shadow: 'shadow-sm' }">
            <div class="flex items-center gap-4">
              <div class="p-3 bg-green-500/10 rounded-lg shrink-0">
                <UIcon name="i-lucide-dollar-sign" class="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div class="truncate">
                <p class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Revenue (USD)</p>
                <p class="text-xl font-bold text-gray-900 dark:text-white truncate mt-1">{{ formatPrice((stats as any)?.revenue_usd || 0, 'USD') }}</p>
              </div>
            </div>
          </UCard>

          <UCard :ui="{ ring: 'ring-1 ring-gray-200 dark:ring-gray-800', shadow: 'shadow-sm' }">
            <div class="flex items-center gap-4">
              <div class="p-3 bg-emerald-500/10 rounded-lg shrink-0">
                <UIcon name="i-lucide-banknote" class="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div class="truncate">
                <p class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Revenue (NGN)</p>
                <p class="text-xl font-bold text-gray-900 dark:text-white truncate mt-1">{{ formatPrice((stats as any)?.revenue_ngn || 0, 'NGN') }}</p>
              </div>
            </div>
          </UCard>

          <UCard :ui="{ ring: 'ring-1 ring-gray-200 dark:ring-gray-800', shadow: 'shadow-sm' }">
            <div class="flex items-center gap-4">
              <div class="p-3 bg-primary/10 rounded-lg shrink-0">
                <UIcon name="i-lucide-shopping-cart" class="w-6 h-6 text-primary" />
              </div>
              <div>
                <p class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Orders</p>
                <p class="text-xl font-bold text-gray-900 dark:text-white mt-1">{{ (stats as any)?.total_orders || 0 }}</p>
              </div>
            </div>
          </UCard>

          <UCard :ui="{ ring: 'ring-1 ring-gray-200 dark:ring-gray-800', shadow: 'shadow-sm' }">
            <div class="flex items-center gap-4">
              <div class="p-3 bg-blue-500/10 rounded-lg shrink-0">
                <UIcon name="i-lucide-check-circle" class="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Paid & Shipped</p>
                <p class="text-xl font-bold text-gray-900 dark:text-white mt-1">{{ (stats as any)?.successful_orders || 0 }}</p>
              </div>
            </div>
          </UCard>
        </div>

        <!-- Orders Ledger Feed -->
        <!-- Skeletons will only show if it is loading AND the list is completely empty -->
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
            :ui="{ ring: 'ring-1 ring-gray-200 dark:ring-gray-800', shadow: 'shadow-sm', body: { padding: 'p-4 sm:p-6' } }"
          >
            <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              
              <!-- Left: Order Details & Customer Identity -->
              <div class="space-y-3 flex-1">
                <div class="flex flex-wrap items-center gap-3">
                  <span class="font-mono text-xs font-bold bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 px-2.5 py-1 rounded">
                    {{ order.reference_number }}
                  </span>
                  <UBadge :color="getStatusBadgeColor(order.status)" variant="subtle" class="uppercase font-bold text-xs tracking-wider">
                    {{ order.status }}
                  </UBadge>
                  <span class="text-xs text-gray-500 dark:text-gray-400">
                    {{ formatDate(order.created_at) }}
                  </span>
                </div>

                <div class="flex items-center gap-2 text-sm text-gray-900 dark:text-white">
                  <UIcon name="i-lucide-user" class="w-4 h-4 text-gray-400 shrink-0" />
                  
                  <span class="font-semibold">{{ order.customer_name || 'Unknown Customer' }}</span>
                  <span class="text-gray-400">&bull;</span>
                  <span class="text-gray-600 dark:text-gray-400 font-mono text-xs">{{ order.customer_email || 'No email associated' }}</span>
                </div>

                <!-- Purchased Items Summary -->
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
              </div>

              <!-- Right: Total & Status Override Actions -->
              <div class="flex lg:flex-col items-center lg:items-end justify-between lg:justify-center gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 border-gray-100 dark:border-gray-800 shrink-0">
                <div class="text-left lg:text-right">
                  <p class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-semibold">Total Ledger</p>
                  <p class="text-xl font-black text-gray-900 dark:text-white font-mono mt-0.5">
                    {{ formatPrice(order.total_amount, order.currency) }}
                  </p>
                </div>

                <div class="flex items-center gap-2">
                  <UDropdownMenu :items="overrideActions(order.id)">
                    <UButton
                      label="Override Status"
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

  </UDashboardPanel>
</template>