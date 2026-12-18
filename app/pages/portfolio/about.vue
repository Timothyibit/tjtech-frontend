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
  <div
    v-if="page"
    class="space-y-14 pb-8 pt-6"
  >
    <!-- Hero Split with Centered Portrait -->
    <header class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border-b border-default pb-12">
      <div class="lg:col-span-8 space-y-4">
        <p class="text-xs font-semibold uppercase tracking-wider text-primary">
          Executive Profile & Philosophy
        </p>
        <h1 class="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-highlighted text-balance">
          {{ page.title }}
        </h1>
        <p class="text-base sm:text-lg text-muted leading-relaxed">
          {{ page.description }}
        </p>
        <div class="flex flex-wrap items-center gap-3 pt-2">
          <UButton
            to="/portfolio"
            label="Full Portfolio Overview"
            icon="i-lucide-layout-grid"
            color="primary"
          />
          <UButton
            to="https://timothyibitoye.cv/"
            target="_blank"
            label="View Online CV"
            icon="i-lucide-file-text"
            color="neutral"
            variant="outline"
          />
          <UButton
            to="https://www.linkedin.com/in/timothyibit/"
            target="_blank"
            label="LinkedIn"
            icon="i-simple-icons-linkedin"
            color="neutral"
            variant="subtle"
          />
        </div>
      </div>

      <div class="lg:col-span-4 flex justify-center lg:justify-end">
        <div class="w-56 sm:w-64 aspect-[4/5] rounded-2xl overflow-hidden border border-default bg-muted shadow-sm">
          <img
            :src="global.picture?.light"
            :alt="global.picture?.alt"
            class="w-full h-full object-cover object-[50%_15%]"
          >
        </div>
      </div>
    </header>

    <!-- Narrative Bio -->
    <article class="prose dark:prose-invert max-w-3xl prose-headings:tracking-tight prose-a:text-primary">
      <MDC
        :value="page.content"
        unwrap="p"
      />
    </article>

    <!-- Visual Highlights -->
    <section class="border-t border-default pt-10 space-y-6">
      <h2 class="text-xl font-bold tracking-tight text-highlighted text-center">
        Work & Snapshot Highlights
      </h2>
      <div class="flex flex-wrap justify-center items-center gap-6 py-4">
        <PolaroidItem
          v-for="(image, index) in page.images"
          :key="index"
          :image="image"
          :index="index"
        />
      </div>
    </section>
  </div>
</template>
