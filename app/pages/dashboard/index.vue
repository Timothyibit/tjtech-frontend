<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  // middleware: 'auth'
})

const config = useRuntimeConfig()
const toast = useToast()
const { isAdmin } = useUserSession()

const { data: orders, pending, error } = await useAsyncData('user-orders-summary', async () => {
  try {
    const token = useCookie('auth_token').value
    
    const res = await $fetch(`${config.public.apiBaseUrl}/v1/orders`, {
      headers: {
        'Accept': 'application/json', // Forces Laravel to return a 401 error instead of a 405 redirect
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      },
      credentials: 'include' // Ensures your GitHub OAuth Sanctum cookies are sent
    })
    
    console.log("Fetched orders successfully:", res)
    return res
  } catch (err: any) {
    console.error("Failed to fetch orders:", err)
    toast.add({ 
      title: 'Could not load orders', 
      description: err.response?._data?.message || 'Check browser console for details.', 
      color: 'error' 
    })
    return []
  }
})

const totalSpent = computed(() => {
  if (!orders.value || !Array.isArray(orders.value)) return 0
  return orders.value
    .filter((order: any) => order.status === 'paid' || order.status === 'successful') // Added 'successful' just in case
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
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="space-y-6">
        <!-- Admin Alert Notice Card -->
        <UAlert
          v-if="isAdmin"
          title="Administrator Privileges Active"
          description="You are currently viewing the customer portal. Switch to the Admin Control Panel to manage products, customers, orders, and system settings."
          icon="i-lucide-shield-check"
          color="primary"
          variant="subtle"
          :actions="[{ label: 'Go to Admin Panel', to: '/admin', color: 'primary' }]"
        />
        
        <!-- Error Banner if API Fails -->
        <UAlert 
          v-if="error" 
          icon="i-lucide-alert-triangle" 
          color="error" 
          variant="subtle" 
          title="Connection Error" 
          :description="error.message" 
        />

        <div v-if="pending" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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
        </div>

        <div class="mt-8">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
            <UButton block size="lg" color="neutral" variant="outline" icon="i-lucide-download" to="/dashboard/orders" class="justify-start">
              Access My Downloads
            </UButton>
            <UButton block size="lg" color="neutral" variant="outline" icon="i-lucide-settings" to="/dashboard/settings" class="justify-start">
              Update Profile Settings
            </UButton>
          </div>
        </div>
      </div>
    </template>

  </UDashboardPanel>
</template>