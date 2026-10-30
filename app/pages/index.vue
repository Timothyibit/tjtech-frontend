<script setup lang="ts">
// 1. Fetch the data directly
const { data: rawPage } = await useAsyncData("index", () =>
  queryCollection("index").first()
);

// 2. Compute the "flattened" version for your template
// This merges the root properties with the meta properties
const page = computed(() => {
  if (!rawPage.value) return null;

  // We spread the raw data, then spread the meta object on top
  // This effectively puts meta properties (cta, hero, sections) at the root
  return {
    ...rawPage.value,
    ...(rawPage.value.meta || {}),
  };
});

// 3. Derived metadata using the 'page' variable
const title = computed(() => {
  const t = page.value?.seo?.title || page.value?.title || ''
  return t.replace(/\[([^\]]+)\]\{[^}]+\}/g, '$1')
})
const description = computed(
  () => page.value?.seo?.description || page.value?.description
);

useSeoMeta({
  title: title,
  description: description,
  ogTitle: title,
  ogDescription: description,
  ogImage: "https://ui.nuxt.com/assets/templates/nuxt/saas-light.png",
});
</script>

<template>
  <div v-if="page">
    <UPageHero
      :title="page.title"
      :description="page.description"
      :links="page.hero?.links || []"
    >
      <template #top>
        <HeroBackground />
      </template>

      <template #title>
        <MDC :value="page.title" unwrap="p" />
      </template>

      <PromotionalVideo />
    </UPageHero>

    <UPageSection
      v-for="(section, index) in (page.sections || [])"
      :key="index"
      :title="section.title"
      :description="section.description"
      :orientation="section.orientation"
      :reverse="section.reverse"
      :features="section.features || []"
    >
      <ImagePlaceholder />
    </UPageSection>

    <UPageSection
      v-if="page.features"
      :title="page.features.title"
      :description="page.features.description"
    >
      <UPageGrid>
        <UPageCard
          v-for="(item, index) in (page.features.items || [])"
          :key="index"
          v-bind="item"
          spotlight
        />
      </UPageGrid>
    </UPageSection>

    <UPageSection
      v-if="page.testimonials"
      id="testimonials"
      :headline="page.testimonials.headline"
      :title="page.testimonials.title"
      :description="page.testimonials.description"
    >
      <UPageColumns class="xl:columns-4">
        <UPageCard
          v-for="(testimonial, index) in (page.testimonials.items || [])"
          :key="index"
          variant="subtle"
          :description="testimonial.quote"
          :ui="{
            description:
              'before:content-[open-quote] after:content-[close-quote]',
          }"
        >
          <template #footer>
            <UUser v-bind="testimonial.user" size="lg" />
          </template>
        </UPageCard>
      </UPageColumns>
    </UPageSection>

    <USeparator />

    <UPageCTA v-if="page.cta" v-bind="page.cta" variant="naked" class="overflow-hidden">
      <LazyStarsBg />
    </UPageCTA>
  </div>
</template>
