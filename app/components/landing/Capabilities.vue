<script setup lang="ts">
interface CapabilityItem {
  title: string
  description: string
  icon: string
}

interface CapabilitiesPage {
  capabilities?: {
    title?: string
    description?: string
    items?: CapabilityItem[]
  }
}

defineProps<{
  page: CapabilitiesPage
}>()
</script>

<template>
  <UPageSection
    v-if="page.capabilities?.items?.length"
    :title="page.capabilities.title"
    :description="page.capabilities.description"
    :ui="{
      container: 'px-0 pt-0! gap-6',
      title: 'text-left text-xl sm:text-xl lg:text-2xl font-medium',
      description: 'text-left mt-2 text-sm sm:text-md lg:text-sm text-muted'
    }"
  >
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-6">
      <div
        v-for="item in page.capabilities.items"
        :key="item.title"
        class="space-y-1.5 border-t border-default/70 pt-4"
      >
        <div class="flex items-center gap-2">
          <UIcon
            :name="item.icon"
            class="size-4 text-primary shrink-0"
          />
          <h3 class="text-sm font-semibold text-highlighted">
            {{ item.title }}
          </h3>
        </div>
        <p class="text-xs sm:text-sm text-muted leading-relaxed">
          {{ item.description }}
        </p>
      </div>
    </div>
  </UPageSection>
</template>
