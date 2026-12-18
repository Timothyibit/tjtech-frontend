<script setup lang="ts">
import { computed } from 'vue'
import type { Period, Range } from '~/types'

const props = defineProps<{
  period: Period
  range: Range
}>()

const config = useRuntimeConfig()
const { getStoredToken } = useUserSession()

// Formats the value into dynamic currency (defaults to NGN)
function formatCurrency(value: number, currencyCode: string = 'NGN'): string {
  return value.toLocaleString('en-NG', {
    style: 'currency',
    currency: currencyCode,
    maximumFractionDigits: 0
  })
}

const { data: apiResponse, pending } = useAsyncData('dashboard-stats', async () => {
  const token = getStoredToken()
  return await $fetch(`${config.public.apiBaseUrl}/v1/dashboard/stats`, {
    headers: {
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    credentials: 'include',
    query: {
      period: props.period,
      start: props.range.start,
      end: props.range.end
    }
  }).catch(() => ({}))
}, {
  watch: [() => props.period, () => props.range],
  server: false,
  lazy: true,
  default: () => ({})
})

const stats = computed(() => {
  const data: any = apiResponse.value || {}

  return [
    {
      title: 'Customers',
      icon: 'i-lucide-users',
      to: '/admin/customers',
      value: data.customers?.value || 0,
      variation: data.customers?.variation || 0
    },
    {
      title: 'Conversions',
      icon: 'i-lucide-chart-pie',
      to: '/admin/orders',
      value: `${data.conversions?.value || 0}%`,
      variation: data.conversions?.variation || 0
    },
    {
      title: 'Revenue',
      icon: 'i-lucide-circle-dollar-sign',
      to: '/admin/orders',
      value: formatCurrency(data.revenue?.value || 0),
      variation: data.revenue?.variation || 0
    },
    {
      title: 'Orders',
      icon: 'i-lucide-shopping-cart',
      to: '/admin/orders',
      value: data.orders?.value || 0,
      variation: data.orders?.variation || 0
    },
    {
      title: `Reviews (${data.reviews?.total || 0})`,
      icon: 'i-lucide-star',
      to: '/admin/reviews',
      value: `${data.reviews?.average_rating || 0} / 5`,
      variation: null as number | null
    }
  ]
})
</script>

<template>
  <UPageGrid class="sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6 lg:gap-px" :class="{ 'opacity-50 transition-opacity': pending }">
    <UPageCard
      v-for="(stat, index) in stats"
      :key="index"
      :icon="stat.icon"
      :title="stat.title"
      :to="stat.to"
      variant="subtle"
      :ui="{
        container: 'gap-y-1.5',
        wrapper: 'items-start',
        leading: 'p-2.5 rounded-full bg-primary/10 ring ring-inset ring-primary/25 flex-col',
        title: 'font-normal text-muted text-xs uppercase'
      }"
      class="lg:rounded-none first:rounded-l-lg last:rounded-r-lg hover:z-1"
    >
      <div class="flex items-center gap-2">
        <span class="text-2xl font-semibold text-highlighted">
          {{ stat.value }}
        </span>

        <UBadge
          v-if="stat.variation !== null"
          :color="stat.variation >= 0 ? 'success' : 'error'"
          variant="subtle"
          class="text-xs"
        >
          {{ stat.variation >= 0 ? '+' : '' }}{{ stat.variation }}%
        </UBadge>
      </div>
    </UPageCard>
  </UPageGrid>
</template>