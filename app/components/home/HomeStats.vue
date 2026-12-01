<script setup lang="ts">
import { computed } from 'vue'
import type { Period, Range, Stat } from '~/types'

const props = defineProps<{
  period: Period
  range: Range
}>()

const config = useRuntimeConfig()

// Formats the value into dynamic currency (defaults to NGN)
function formatCurrency(value: number, currencyCode: string = 'NGN'): string {
  return value.toLocaleString('en-NG', {
    style: 'currency',
    currency: currencyCode,
    maximumFractionDigits: 0
  })
}

// Switched to useAsyncData with lazy: true so the page renders instantly!
const { data: apiResponse, pending } = useAsyncData('dashboard-stats', async () => {
  return await $fetch(`${config.public.apiBaseUrl}/v1/dashboard/stats`, {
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

const stats = computed<Stat[]>(() => {
  const data = apiResponse.value || {}

  return [
    {
      title: 'Customers',
      icon: 'i-lucide-users',
      value: data.customers?.value || 0,
      variation: data.customers?.variation || 0
    },
    {
      title: 'Conversions',
      icon: 'i-lucide-chart-pie',
      // Added the % sign to reflect real conversion rates
      value: `${data.conversions?.value || 0}%`,
      variation: data.conversions?.variation || 0
    },
    {
      title: 'Revenue',
      icon: 'i-lucide-circle-dollar-sign',
      // Formats the real amount from the database
      value: formatCurrency(data.revenue?.value || 0),
      variation: data.revenue?.variation || 0
    },
    {
      title: 'Orders',
      icon: 'i-lucide-shopping-cart',
      value: data.orders?.value || 0,
      variation: data.orders?.variation || 0
    }
  ]
})
</script>

<template>
  <UPageGrid class="lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-px" :class="{ 'opacity-50 transition-opacity': pending }">
    <UPageCard
      v-for="(stat, index) in stats"
      :key="index"
      :icon="stat.icon"
      :title="stat.title"
      to="/admin/customers"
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