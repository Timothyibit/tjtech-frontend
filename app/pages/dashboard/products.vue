<script setup lang="ts">
definePageMeta({ layout: 'dashboard' })
useSeoMeta({ title: 'My Products | T-J Technologies' })

const { isEnabled, fetchFlags } = useFeatureFlags()
const enabled = computed(() => isEnabled('my_products'))
const { data: items, pending, refresh } = useApiFetch<any[]>('/v1/me/entitlements', {
  server: false,
  lazy: true,
  immediate: false
})

onMounted(async () => {
  await fetchFlags()
  if (enabled.value) {
    await refresh()
  }
})
</script>

<template>
  <div class="p-6 space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-highlighted">
        My Products
      </h1>
      <p class="text-sm text-muted mt-1">
        Manage licensed software, hosted applications and access instructions.
      </p>
    </div>

    <div v-if="!enabled" class="py-12 text-center border border-dashed border-default rounded-xl">
      <p class="text-sm text-muted">
        Software product access cards will appear here once enabled.
      </p>
    </div>
    <div v-else-if="pending" class="py-12 text-center text-muted">
      Loading products...
    </div>
    <div v-else-if="!items || items.length === 0" class="py-12 text-center border border-dashed border-default rounded-xl">
      <p class="text-sm text-muted">
        No licensed products yet.
      </p>
    </div>
    <div v-else class="grid gap-4 md:grid-cols-2">
      <UCard v-for="item in items" :key="item.id">
        <h2 class="font-semibold text-highlighted">
          {{ item.product?.name || 'Software Product' }}
        </h2>
        <p class="text-xs text-muted capitalize mt-1">
          {{ item.type }} · {{ item.status }}
        </p>
      </UCard>
    </div>
  </div>
</template>
