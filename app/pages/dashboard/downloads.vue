<script setup lang="ts">
definePageMeta({ layout: 'dashboard' })
useSeoMeta({ title: 'My Downloads | T-J Technologies' })

const { data: items, pending } = useApiFetch<any[]>('/v1/me/entitlements', {
  server: false,
  lazy: true
})
</script>

<template>
  <div class="p-6 space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-highlighted">
        My Downloads
      </h1>
      <p class="text-sm text-muted mt-1">
        Secure access to purchased digital files and resources.
      </p>
    </div>

    <div v-if="pending" class="py-12 text-center text-muted">
      Loading downloads...
    </div>

    <div v-else-if="!items || items.length === 0" class="py-12 text-center border border-dashed border-default rounded-xl">
      <p class="text-sm text-muted">
        No downloadable items yet.
      </p>
      <UButton class="mt-4" color="primary" to="/products">
        Browse Products
      </UButton>
    </div>

    <div v-else class="grid gap-4 md:grid-cols-2">
      <UCard v-for="item in items" :key="item.id">
        <div class="flex items-center justify-between gap-4">
          <div class="min-w-0">
            <h2 class="font-semibold text-highlighted truncate">
              {{ item.product?.name || 'Digital Asset' }}
            </h2>
            <p class="text-xs text-muted capitalize mt-1">
              Status: {{ item.status }}
            </p>
          </div>
          <UButton size="sm" color="primary" variant="soft" to="/dashboard/orders">
            View Order
          </UButton>
        </div>
      </UCard>
    </div>
  </div>
</template>
