<script setup lang="ts">
interface AboutPage {
  about?: {
    title?: string
    description?: string
  }
}

defineProps<{
  page: AboutPage
}>()
</script>

<template>
  <UPageSection
    :title="page.about?.title"
    :description="page.about?.description"
    :ui="{
      container: 'p-0!',
      title: 'text-left text-xl sm:text-xl lg:text-2xl font-medium',
      description: 'text-left mt-3 text-sm sm:text-md lg:text-sm text-muted leading-relaxed'
    }"
  />
</template>
