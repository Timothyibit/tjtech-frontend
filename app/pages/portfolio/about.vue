<script setup lang="ts">
import { computed } from 'vue'

definePageMeta({
  layout: 'portfolio'
})

const { portfolio, fetchPublicPortfolio } = usePortfolioData()

await useAsyncData('portfolio-public-data', () => fetchPublicPortfolio())

const page = computed(() => portfolio.value.aboutPage)
const profile = computed(() => portfolio.value.profile)
const seo = computed(() => portfolio.value.seo.about)

const portraitSrc = computed(() => page.value.portrait || profile.value.portraitLight)
const portraitAlt = computed(() => page.value.portraitAlt || profile.value.portraitAlt)

useSeoMeta({
  title: () => seo.value?.title || page.value.title,
  ogTitle: () => seo.value?.title || page.value.title,
  description: () => seo.value?.description || page.value.description,
  ogDescription: () => seo.value?.description || page.value.description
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
          :src="portraitSrc"
          :alt="portraitAlt"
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
          :key="`${image.src}-${index}`"
          :image="image"
          :index="index"
        />
      </div>
    </UPageSection>
  </UPage>
</template>
