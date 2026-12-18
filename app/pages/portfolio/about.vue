<script setup lang="ts">
import { computed } from 'vue'

definePageMeta({
  layout: 'portfolio'
})

const { data: rawPage } = await useAsyncData('portfolio-about', () => {
  return queryCollection('portfolio_about').first()
})

if (!rawPage.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Page not found',
    fatal: true
  })
}

const page = computed(() => ({
  ...rawPage.value,
  ...(rawPage.value?.meta || {})
}))

const { global } = useAppConfig()

const title = computed(() => page.value?.seo?.title || page.value?.title)
const description = computed(() => page.value?.seo?.description || page.value?.description)

useSeoMeta({
  title: title.value,
  ogTitle: title.value,
  description: description.value,
  ogDescription: description.value
})
</script>

<template>
  <UPage v-if="page">
    <UPageHero
      :title="page.title"
      :description="page.description"
      orientation="horizontal"
      :ui="{
        container: 'lg:flex sm:flex-row items-center gap-8',
        title: 'mx-0! text-left',
        description: 'mx-0! text-left',
        links: 'justify-start'
      }"
    >
      <div class="sm:rotate-4 size-36 sm:size-40 rounded-lg overflow-hidden ring ring-default ring-offset-3 ring-offset-bg bg-elevated shrink-0 mx-auto sm:mx-0">
        <img
          :src="global.picture?.light"
          :alt="global.picture?.alt"
          class="w-full h-full object-cover object-[50%_15%]"
        >
      </div>
    </UPageHero>

    <UPageSection
      :ui="{
        container: 'pt-0!'
      }"
    >
      <div class="prose dark:prose-invert max-w-3xl">
        <MDC
          :value="page.content"
          unwrap="p"
        />
      </div>

      <div class="flex flex-row flex-wrap justify-center items-center py-10 gap-4 sm:-space-x-6 sm:gap-0">
        <PolaroidItem
          v-for="(image, index) in page.images"
          :key="index"
          :image="image"
          :index="index"
        />
      </div>
    </UPageSection>
  </UPage>
</template>
