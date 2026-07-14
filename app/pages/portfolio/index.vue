<script setup lang="ts">
import { computed } from "vue";

definePageMeta({
  layout: "portfolio",
});

// 1. Fetch raw data
const { data: rawPage } = await useAsyncData("portfolio_index", () => {
  return queryCollection("portfolio_index").first();
});

if (!rawPage.value) {
  throw createError({
    statusCode: 404,
    statusMessage: "Page not found",
    fatal: true,
  });
}

// 2. Flatten the data so child components can read it directly
const page = computed(() => {
  return {
    ...rawPage.value,
    ...(rawPage.value?.meta || {}), // Unwraps the YAML data to the top level
  };
});

// 3. Setup SEO safely
useSeoMeta({
  title: page.value.seo?.title || page.value.title,
  ogTitle: page.value.seo?.title || page.value.title,
  description: page.value.seo?.description || page.value.description,
  ogDescription: page.value.seo?.description || page.value.description,
  ogImage: "https://ui.nuxt.com/assets/templates/nuxt/portfolio-light.png",
});
</script>

<template>
  <UPage v-if="page">
    <LandingHero :page />
    <UPageSection
      :ui="{
        container: 'pt-0! lg:grid lg:grid-cols-2 lg:gap-8',
      }"
    >
      <LandingAbout :page />
      <LandingWorkExperience :page />
    </UPageSection>
    <LandingBlog :page />
    <LandingTestimonials :page />
    <LandingFAQ :page />
  </UPage>
</template>
