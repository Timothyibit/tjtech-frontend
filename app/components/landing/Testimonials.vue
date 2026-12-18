<script setup lang="ts">
interface TestimonialItem {
  quote: string
  author: {
    name: string
    description?: string
    avatar?: {
      src: string
      alt?: string
    }
  }
}

interface TestimonialsPage {
  testimonials?: TestimonialItem[]
}

defineProps<{
  page: TestimonialsPage
}>()
</script>

<template>
  <UPageSection
    :ui="{
      container: 'px-0 pt-0!'
    }"
  >
    <UCarousel
      v-slot="{ item }"
      :items="page.testimonials || []"
      :autoplay="{ delay: 4500 }"
      loop
      dots
      :ui="{
        viewport: '-mx-4 sm:-mx-12 lg:-mx-16 bg-elevated/50 max-w-(--ui-container)'
      }"
    >
      <UPageCTA
        :description="item.quote"
        variant="naked"
        class="rounded-none"
        :ui="{
          container: 'sm:py-12 lg:py-12 sm:gap-8',
          description: 'text-base! text-balance before:content-[open-quote] before:text-5xl lg:before:text-7xl before:inline-block before:text-dimmed before:absolute before:-ml-6 lg:before:-ml-10 before:-mt-2 lg:before:-mt-4 after:content-[close-quote] after:text-5xl lg:after:text-7xl after:inline-block after:text-dimmed after:absolute after:mt-1 lg:after:mt-0 after:ml-1 lg:after:ml-2'
        }"
      >
        <div class="flex items-center justify-center gap-3.5">
          <img
            v-if="item.author?.avatar?.src"
            :src="item.author.avatar.src"
            :alt="item.author.avatar.alt || item.author.name"
            class="size-12 rounded-full object-cover object-top ring-1 ring-default shrink-0"
          >
          <div class="text-left">
            <p class="text-sm font-semibold text-highlighted">
              {{ item.author?.name }}
            </p>
            <p
              v-if="item.author?.description"
              class="text-xs text-muted"
            >
              {{ item.author.description }}
            </p>
          </div>
        </div>
      </UPageCTA>
    </UCarousel>
  </UPageSection>
</template>
