<script setup lang="ts">
import { h, resolveComponent, ref, onMounted } from 'vue'
import type { TableColumn } from '@nuxt/ui'

definePageMeta({
  layout: "admin",
});

const route = useRoute();
const config = useRuntimeConfig();
const UBadge = resolveComponent('UBadge');
const customerId = route.params.id;

const user = ref<any>(null)
const payments = ref<any>([])
const pending = ref(true)

const loadData = async () => {
  pending.value = true
  try {
    const [userData, paymentData] = await Promise.all([
      $fetch(`${config.public.apiBaseUrl}/v1/admin/customers/${customerId}`),
      $fetch(`${config.public.apiBaseUrl}/v1/admin/customers/${customerId}/payments`)
    ])
    user.value = userData
    payments.value = paymentData
  } catch (error) {
    console.error("Failed to fetch customer data")
  } finally {
    pending.value = false
  }
}

onMounted(() => {
  loadData()
})

const links = [
  { label: 'Profile Details', icon: 'i-lucide-user', to: `/admin/customers/${customerId}`, exact: true },
  { label: 'Payment History', icon: 'i-lucide-wallet', to: `/admin/customers/${customerId}/payments` }
];

const columns: TableColumn<any>[] = [
  {
    accessorKey: 'reference_number',
    header: 'Reference',
    cell: ({ row }) => h('span', { class: 'font-mono text-xs whitespace-nowrap' }, row.original.reference_number)
  },
  {
    accessorKey: 'created_at',
    header: 'Date',
    cell: ({ row }) => {
      const dateStr = new Date(row.original.created_at).toLocaleString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
      });
      return h('span', { class: 'whitespace-nowrap' }, dateStr);
    }
  },
  {
    accessorKey: 'items',
    header: 'Products',
    cell: ({ row }) => {
      if (!row.original.items || !row.original.items.length) return '-';
      const items = row.original.items.map((item: any) => `${item.product?.name || 'Item'} (x${item.quantity})`);
      return h('div', { class: 'text-sm truncate max-w-[200px]' }, items.join(', '));
    }
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const color = {
        paid: 'success' as const, shipped: 'info' as const, pending: 'warning' as const,
        failed: 'error' as const, refunded: 'neutral' as const
      }[row.original.status as string] || 'neutral';
      return h(UBadge, { class: 'capitalize font-bold tracking-wider text-xs whitespace-nowrap', variant: 'subtle', color }, () => row.original.status);
    }
  },
  {
    accessorKey: 'total_amount',
    header: () => h('div', { class: 'text-right whitespace-nowrap' }, 'Total Amount'),
    cell: ({ row }) => {
      const amount = Number.parseFloat(row.original.total_amount);
      const formatted = new Intl.NumberFormat('en-NG', {
        style: 'currency', currency: row.original.currency || 'NGN'
      }).format(amount);
      return h('div', { class: 'text-right font-medium whitespace-nowrap' }, formatted);
    }
  }
];
</script>

<template>
  <UDashboardPanel grow class="overflow-hidden flex flex-col h-full">
    
    <UDashboardNavbar :toggle="false" :title="user?.name ? `${user.name}'s Ledger` : 'Loading...'" class="shrink-0">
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
      <div class="max-w-6xl mx-auto w-full">
        <UCard :ui="{ ring: 'ring-1 ring-gray-200 dark:ring-gray-800', shadow: 'shadow-sm', body: { padding: 'p-0 sm:p-0' } }">
          
          <div class="overflow-x-auto">
            <ClientOnly>
                <UTable
                    :data="payments || []"
                    :columns="columns"
                    :loading="pending"
                    class="min-w-[800px] w-full"
                    :ui="{
                        base: 'min-w-full w-full border-separate border-spacing-0', 
                        thead: '[&>tr]:bg-elevated/50 [&>tr]:after:content-none',
                        tbody: '[&>tr]:last:[&>td]:border-b-0',
                        th: 'py-3 px-4 first:rounded-tl-lg last:rounded-tr-lg border-b border-default',
                        td: 'py-3 px-4 border-b border-default text-sm'
                    }"
                />
              <template #fallback>
                <div class="p-6 space-y-4 w-full">
                  <USkeleton v-for="i in 5" :key="i" class="h-12 w-full" />
                </div>
              </template>
            </ClientOnly>
          </div>

          <div v-if="!pending && (!payments || payments.length === 0)" class="text-center py-12 px-4">
            <UIcon name="i-lucide-receipt" class="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 class="text-base font-medium text-gray-900 dark:text-white">No Payment History</h3>
            <p class="text-sm text-gray-500 mt-1">This customer has not placed any orders yet.</p>
          </div>
        </UCard>
      </div>
    </div>
  </UDashboardPanel>
</template>