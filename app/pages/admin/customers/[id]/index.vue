<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePageMeta({
  layout: "admin",
});

const route = useRoute();
const config = useRuntimeConfig();
const toast = useToast();
const customerId = route.params.id;

const user = ref<any>(null)
const pending = ref(true)

const refresh = async () => {
  pending.value = true
  try {
    user.value = await $fetch(`${config.public.apiBaseUrl}/v1/admin/customers/${customerId}`)
  } catch (error) {
    toast.add({ title: 'Error', description: 'Could not load customer data.', color: 'error' });
  } finally {
    pending.value = false
  }
}

onMounted(() => {
  refresh()
})

const links = [
  { label: 'Profile Details', icon: 'i-lucide-user', to: `/admin/customers/${customerId}`, exact: true },
  { label: 'Payment History', icon: 'i-lucide-wallet', to: `/admin/customers/${customerId}/payments` }
];

const updateUserStatus = async (newStatus: string) => {
  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/admin/customers/${customerId}/status`, {
      method: 'PUT',
      body: { status: newStatus }
    });
    toast.add({ title: 'Success', description: `Account is now ${newStatus}.`, color: 'success' });
    refresh();
  } catch (error: any) {
    toast.add({ title: 'Error', description: error.response?._data?.message || 'Update failed.', color: 'error' });
  }
};

const updateUserRole = async (newRole: string) => {
  try {
    await $fetch(`${config.public.apiBaseUrl}/v1/admin/customers/${customerId}/role`, {
      method: 'PUT',
      body: { role: newRole }
    })
    toast.add({ title: 'Role Updated', description: `User promoted to ${newRole.toUpperCase()}.`, color: 'success' })
    refresh()
  } catch (error: any) {
    toast.add({ title: 'Update Failed', description: error.response?._data?.message || 'Could not update role.', color: 'error' })
  }
}

const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    active: 'success', subscribed: 'success', suspended: 'error', unsubscribed: 'error', bounced: 'warning'
  };
  return colors[status] || 'neutral';
};

const formatDate = (dateString: string) => {
  if (!dateString) return 'Unknown';
  return new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
};
</script>

<template>
  <UDashboardPanel grow class="overflow-hidden flex flex-col h-full">
    
    <UDashboardNavbar :toggle="false" :title="user?.name ? `${user.name}'s Profile` : 'Loading...'" class="shrink-0">
      <template #leading>
        <AdminSidebarToggle />
      </template>
        <UButton color="gray" variant="ghost" icon="i-lucide-arrow-left" to="/admin/customers" />
    </UDashboardNavbar>

    <UDashboardToolbar class="py-0 px-1.5 overflow-x-auto shrink-0 border-b border-gray-200 dark:border-gray-800">
      <UHorizontalNavigation :links="links" />
    </UDashboardToolbar>

    <!-- SCROLL FIX: The main content container handles the scrolling natively -->
    <div class="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 custom-scrollbar">
      <div class="max-w-4xl space-y-8 mx-auto">
        <div v-if="pending && !user" class="space-y-6 w-full">
          <USkeleton class="h-32 w-full rounded-xl" />
          <USkeleton class="h-64 w-full rounded-xl" />
        </div>

        <template v-else-if="user">
          <UCard :ui="{ ring: 'ring-1 ring-gray-200 dark:ring-gray-800', shadow: 'shadow-sm' }">
            <div class="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <UAvatar :src="user.avatar || `https://api.dicebear.com/9.x/avataaars/svg?seed=${user.name}`" size="3xl" />
              <div class="flex-1">
                <h2 class="text-2xl font-bold text-gray-900 dark:text-white">{{ user.name }}</h2>
                <p class="text-gray-500 dark:text-gray-400 font-mono mt-1 break-all">{{ user.email }}</p>
                <div class="flex flex-wrap items-center gap-3 mt-3">
                  <UBadge :color="getStatusColor(user.status || 'active')" variant="subtle" class="capitalize">
                    {{ user.status || 'active' }}
                  </UBadge>
                  <UBadge color="primary" variant="subtle" class="capitalize" v-if="user.role">
                    {{ user.role }}
                  </UBadge>
                </div>
              </div>
              
              <div class="flex flex-col gap-2 w-full sm:w-auto shrink-0 mt-4 sm:mt-0">
                <UButton 
                  v-if="user.role !== 'admin'" 
                  label="Promote to Admin" 
                  icon="i-lucide-shield-check" 
                  color="neutral" 
                  variant="outline" 
                  @click="updateUserRole('admin')" 
                  class="w-full justify-center"
                />
                <UButton 
                  v-else 
                  label="Demote to User" 
                  icon="i-lucide-shield-minus" 
                  color="neutral" 
                  variant="outline" 
                  @click="updateUserRole('user')" 
                  class="w-full justify-center"
                />

                <UButton 
                  v-if="user.status !== 'suspended'" 
                  label="Suspend Account" 
                  icon="i-lucide-ban" 
                  color="error" 
                  variant="outline" 
                  @click="updateUserStatus('suspended')" 
                  class="w-full justify-center"
                />
                <UButton 
                  v-else 
                  label="Activate Account" 
                  icon="i-lucide-check-circle" 
                  color="success" 
                  variant="outline" 
                  @click="updateUserStatus('active')" 
                  class="w-full justify-center"
                />
              </div>
            </div>
          </UCard>

          <UCard :ui="{ ring: 'ring-1 ring-gray-200 dark:ring-gray-800', shadow: 'shadow-sm', header: { padding: 'p-4 sm:px-6' } }">
            <template #header>
              <h3 class="text-base font-semibold leading-6 text-gray-900 dark:text-white">System Data</h3>
            </template>
            
            <dl class="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-8">
              <div class="sm:col-span-1">
                <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Customer ID</dt>
                <dd class="mt-1 text-sm text-gray-900 dark:text-white font-mono break-all">{{ user.id }}</dd>
              </div>
              <div class="sm:col-span-1">
                <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Joined Date</dt>
                <dd class="mt-1 text-sm text-gray-900 dark:text-white">{{ formatDate(user.created_at) }}</dd>
              </div>
              <div class="sm:col-span-1">
                <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Location</dt>
                <dd class="mt-1 text-sm text-gray-900 dark:text-white">{{ user.location || 'Location not provided' }}</dd>
              </div>
              <div class="sm:col-span-1">
                <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Authentication</dt>
                <dd class="mt-1 text-sm text-gray-900 dark:text-white capitalize">{{ user.provider || 'Email / Password' }}</dd>
              </div>
            </dl>
          </UCard>
        </template>

        <div v-else class="text-center py-12">
          <UIcon name="i-lucide-user-x" class="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 class="text-lg font-medium text-gray-900 dark:text-white">Customer Not Found</h3>
          <p class="text-gray-500 mt-1">This user may have been deleted.</p>
        </div>
      </div>
    </div>
  </UDashboardPanel>
</template>