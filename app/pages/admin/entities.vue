<script setup lang="ts">
definePageMeta({ layout: 'admin' })
useSeoMeta({ title: 'Legal Entities | Admin | T-J Technologies' })

interface LegalEntity {
  id: number
  code: string
  legal_name: string
  country_code: string
  default_currency: string
}

const { isEnabled, fetchFlags } = useFeatureFlags()
const corporateEnabled = computed(() => isEnabled('t4_corporate'))
const { data: entities, pending, refresh } = useApiFetch<LegalEntity[]>('/v1/admin/entities', {
  server: false,
  lazy: true,
  immediate: false
})

onMounted(async () => {
  await fetchFlags()
  if (corporateEnabled.value) {
    await refresh()
  }
})
</script>

<template>
  <div class="p-6 space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-highlighted">
        Legal Entities & Divisions
      </h1>
      <p class="text-sm text-muted mt-1">
        Manage corporate entities, merchant-of-record boundaries and per-currency reporting.
      </p>
    </div>

    <div v-if="!corporateEnabled" class="py-12 text-center border border-dashed border-default rounded-xl">
      <p class="text-sm text-muted">
        Corporate entity management is gated off until legal and accounting sign-off.
      </p>
    </div>
    <div v-else-if="pending" class="py-12 text-center text-muted">
      Loading entities...
    </div>
    <div v-else-if="!entities || entities.length === 0" class="py-12 text-center border border-dashed border-default rounded-xl">
      <p class="text-sm text-muted">
        No legal entities registered yet.
      </p>
    </div>
    <div v-else class="grid gap-4 md:grid-cols-2">
      <UCard v-for="entity in entities" :key="entity.id">
        <div class="flex items-center justify-between">
          <h2 class="font-semibold text-highlighted">
            {{ entity.legal_name }}
          </h2>
          <span class="text-xs text-muted">{{ entity.code }}</span>
        </div>
        <p class="text-xs text-muted mt-1">
          {{ entity.country_code }} · {{ entity.default_currency }}
        </p>
      </UCard>
    </div>
  </div>
</template>
