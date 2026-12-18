<script setup lang="ts">
definePageMeta({
  layout: 'dashboard'
})

const config = useRuntimeConfig()
const { isAdmin, loggedIn, getStoredToken } = useUserSession()
const { wishlistCount, fetchWishlist } = useWishlist()

onMounted(() => {
  if (loggedIn.value) {
    fetchWishlist()
  }
})

const { data: orders, pending, error, refresh } = useAsyncData('user-orders-summary', async () => {
  const token = getStoredToken()
  return await $fetch(`${config.public.apiBaseUrl}/v1/orders`, {
    headers: {
      'Accept': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    },
    credentials: 'include'
  })
}, { server: false, lazy: true, default: () => [] })

const totalSpent = computed(() => {
  if (!orders.value || !Array.isArray(orders.value)) return 0
  return orders.value
    .filter((order: any) => order.status === 'paid' || order.status === 'successful')
    .reduce((sum: number, order: any) => sum + Number(order.total_amount), 0)
})

const formatPrice = (price: number) => {
  const currency = Array.isArray(orders.value) && orders.value.length > 0 ? orders.value[0].currency : 'USD'
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(price)
}
</script>

<template>
  <UDashboardPanel grow id="overview">
    <template #header>
      <UDashboardNavbar title="Account Overview">
        <template #right>
          <UButton
            v-if="isAdmin"
            label="Open Admin Control Panel"
            icon="i-lucide-shield-alert"
            to="/admin"
            color="primary"
            variant="subtle"
            size="sm"
          />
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
    </template>

    <template #body>
      <div class="space-y-6">
        <UAlert
          v-if="isAdmin"
          title="Administrator Privileges Active"
          description="You are currently viewing the customer portal. Switch to the Admin Control Panel to manage products, customers, orders, and system settings."
          icon="i-lucide-shield-check"
          color="primary"
          variant="subtle"
          :actions="[{ label: 'Go to Admin Panel', to: '/admin', color: 'primary' }]"
        />

        <UAlert
          v-if="error"
          icon="i-lucide-alert-triangle"
          color="error"
          variant="subtle"
          title="Unable to Load Orders"
          :description="error.message || 'Could not load your orders right now. Please try again.'"
          :actions="[{ label: 'Retry', onClick: () => refresh() }]"
        />

        <div v-if="pending" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <USkeleton class="h-32 w-full rounded-xl" />
          <USkeleton class="h-32 w-full rounded-xl" />
          <USkeleton class="h-32 w-full rounded-xl" />
        </div>

        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <UCard :ui="{ ring: 'ring-1 ring-gray-200 dark:ring-gray-800', shadow: 'shadow-sm' }">
            <div class="flex items-center gap-4">
              <div class="p-3 bg-primary/10 rounded-lg">
                <UIcon name="i-lucide-shopping-cart" class="w-6 h-6 text-primary" />
              </div>
              <div>
                <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Total Orders</p>
                <p class="text-2xl font-bold text-gray-900 dark:text-white">{{ Array.isArray(orders) ? orders.length : 0 }}</p>
              </div>
            </div>
          </UCard>

          <UCard :ui="{ ring: 'ring-1 ring-gray-200 dark:ring-gray-800', shadow: 'shadow-sm' }">
            <div class="flex items-center gap-4">
              <div class="p-3 bg-green-500/10 rounded-lg">
                <UIcon name="i-lucide-banknote" class="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Total Spent</p>
                <p class="text-2xl font-bold text-gray-900 dark:text-white">{{ formatPrice(totalSpent) }}</p>
              </div>
            </div>
          </UCard>

          <NuxtLink to="/dashboard/favorites" class="block group">
            <UCard :ui="{ ring: 'ring-1 ring-gray-200 dark:ring-gray-800', shadow: 'shadow-sm' }" class="h-full transition-colors group-hover:bg-elevated/40">
              <div class="flex items-center gap-4">
                <div class="p-3 bg-rose-500/10 rounded-lg">
                  <UIcon name="i-lucide-heart" class="w-6 h-6 text-rose-500" />
                </div>
                <div>
                  <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Saved Favorites</p>
                  <p class="text-2xl font-bold text-gray-900 dark:text-white">{{ wishlistCount }}</p>
                </div>
              </div>
            </UCard>
          </NuxtLink>
        </div>

        <div class="mt-8">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl">
            <UButton block size="lg" color="neutral" variant="outline" icon="i-lucide-download" to="/dashboard/orders" class="justify-start">
              Access My Downloads
            </UButton>
            <UButton block size="lg" color="neutral" variant="outline" icon="i-lucide-heart" to="/dashboard/favorites" class="justify-start">
              View Saved Favorites
            </UButton>
            <UButton block size="lg" color="neutral" variant="outline" icon="i-lucide-settings" to="/dashboard/settings" class="justify-start">
              Update Profile Settings
            </UButton>
            <UButton block size="lg" color="neutral" variant="outline" icon="i-lucide-shield-check" to="/dashboard/settings/security" class="justify-start">
              Setup 2FA & Security
            </UButton>
          </div>
        </div>
      </div>
    </template>
  </UDashboardPanel>
</template>
