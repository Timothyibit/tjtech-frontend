<script setup lang="ts">
definePageMeta({ layout: 'dashboard' })
useSeoMeta({ title: 'Deliveries | T-J Technologies' })

interface Shipment {
  id: number
  carrier?: string | null
  tracking_number?: string | null
  status: string
  order?: { reference_number: string, status: string }
  address?: { recipient_name: string, city: string, state_or_region: string }
}

const { isEnabled, fetchFlags } = useFeatureFlags()
const hardwareEnabled = computed(() => isEnabled('t3_hardware'))
const { data: shipments, pending, refresh } = useApiFetch<Shipment[]>('/v1/me/shipments', {
  server: false,
  lazy: true,
  immediate: false
})

onMounted(async () => {
  await fetchFlags()
  if (hardwareEnabled.value) {
    await refresh()
  }
})
</script>

<template>
  <div class="p-6 space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-highlighted">
        Deliveries
      </h1>
      <p class="text-sm text-muted mt-1">
        Track physical hardware shipments, courier details and warranty requests.
      </p>
    </div>

    <div v-if="!hardwareEnabled" class="py-12 text-center border border-dashed border-default rounded-xl">
      <p class="text-sm text-muted">
        Hardware deliveries are not yet enabled.
      </p>
      <UButton class="mt-4" color="primary" to="/products">
        Browse Products
      </UButton>
    </div>
    <div v-else-if="pending" class="py-12 text-center text-muted">
      Loading deliveries...
    </div>
    <div v-else-if="!shipments || shipments.length === 0" class="py-12 text-center border border-dashed border-default rounded-xl">
      <p class="text-sm text-muted">
        No shipments yet.
      </p>
    </div>
    <div v-else class="grid gap-4 md:grid-cols-2">
      <UCard v-for="shipment in shipments" :key="shipment.id">
        <div class="space-y-1">
          <div class="flex items-center justify-between gap-2">
            <h2 class="font-semibold text-highlighted">
              Order {{ shipment.order?.reference_number || `#${shipment.id}` }}
            </h2>
            <span class="text-xs font-medium capitalize text-muted">{{ shipment.status }}</span>
          </div>
          <p v-if="shipment.carrier || shipment.tracking_number" class="text-xs text-muted">
            {{ shipment.carrier || 'Carrier pending' }}<span v-if="shipment.tracking_number"> · {{ shipment.tracking_number }}</span>
          </p>
        </div>
      </UCard>
    </div>
  </div>
</template>
