<script setup lang="ts">
const { site } = useSiteContent()

const home = computed(() => site.value.home)
const seo = computed(() => site.value.seo.home)

const title = computed(() => {
  const t = seo.value?.title || home.value.title || 'T-J Technologies'
  return t.replace(/\[([^\]]+)\]\{[^}]+\}/g, '$1')
})
const description = computed(() => seo.value?.description || home.value.description)

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogImage: 'https://ui.nuxt.com/assets/templates/nuxt/saas-light.png'
})
</script>

<template>
  <div>
    <UPageHero
      :title="home.title"
      :description="home.description"
      :links="(home.heroLinks as any)"
    >
      <template #top>
        <HeroBackground />
      </template>

      <template #title>
        <MDC
          :value="home.title"
          unwrap="p"
        />
      </template>

      <PromotionalVideo />
    </UPageHero>

    <UPageSection
      v-for="(section, index) in home.sections"
      :key="section.id || index"
      :title="section.title"
      :description="section.description"
      :orientation="section.orientation"
      :reverse="section.reverse"
      :features="(section.features as any)"
    >
      <div class="rounded-xl overflow-hidden border border-default bg-elevated/40 shadow-sm aspect-[16/10]">
        <img
          :src="index === 0 ? '/assets/aistudio/3_d4ae025b.png' : '/assets/aistudio/1_961bccc9.png'"
          :alt="section.title"
          class="w-full h-full object-contain bg-white dark:bg-zinc-900"
        >
      </div>
    </UPageSection>

    <UPageSection
      v-if="home.features"
      :title="home.features.title"
      :description="home.features.description"
    >
      <UPageGrid>
        <UPageCard
          v-for="(item, index) in home.features.items"
          :key="index"
          v-bind="(item as any)"
          spotlight
        />
      </UPageGrid>
    </UPageSection>

    <UPageSection
      v-if="home.featuredWork?.items?.length"
      :headline="home.featuredWork.headline"
      :title="home.featuredWork.title"
      :description="home.featuredWork.description"
    >
      <UPageGrid class="lg:grid-cols-2">
        <UPageCard
          v-for="project in home.featuredWork.items"
          :key="project.title"
          :title="project.title"
          :description="project.description"
          :to="project.to"
          variant="subtle"
        >
          <template #header>
            <div class="aspect-[16/10] w-full overflow-hidden rounded-t-lg bg-white dark:bg-zinc-900 border-b border-default/60">
              <img
                :src="project.image"
                :alt="project.title"
                class="w-full h-full object-contain"
              >
            </div>
          </template>
        </UPageCard>
      </UPageGrid>

      <div class="flex justify-center pt-4">
        <UButton
          :to="home.featuredWork.ctaTo || '/portfolio/projects'"
          :label="home.featuredWork.ctaLabel || 'Explore Our Work'"
          color="neutral"
          variant="outline"
          trailing-icon="i-lucide-arrow-right"
        />
      </div>
    </UPageSection>

    <UPageSection
      v-if="home.testimonials"
      id="testimonials"
      :headline="home.testimonials.headline"
      :title="home.testimonials.title"
      :description="home.testimonials.description"
    >
      <UPageColumns class="xl:columns-4">
        <UPageCard
          v-for="(testimonial, index) in home.testimonials.items"
          :key="index"
          variant="subtle"
          :description="testimonial.quote"
          :ui="{
            description:
              'before:content-[open-quote] after:content-[close-quote]'
          }"
        >
          <template #footer>
            <UUser
              v-bind="testimonial.user"
              size="lg"
            />
          </template>
        </UPageCard>
      </UPageColumns>
    </UPageSection>

    <USeparator />

    <UPageCTA
      v-if="home.cta"
      :title="home.cta.title"
      :description="home.cta.description"
      :links="(home.cta.links as any)"
      variant="naked"
      class="overflow-hidden"
    >
      <LazyStarsBg />
    </UPageCTA>
  </div>
</template>
