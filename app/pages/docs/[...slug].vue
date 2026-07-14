<script setup lang="ts">
definePageMeta({
  layout: "docs",
});

const route = useRoute();

// 1. Fetch raw data
const { data: rawPage } = await useAsyncData(route.path, () =>
  queryCollection("docs").path(route.path).first()
);

if (!rawPage.value) {
  throw createError({
    statusCode: 404,
    statusMessage: "Page not found",
    fatal: true,
  });
}

// 2. Flatten for template safety (covers both standard body and any custom meta fields)
const page = computed(() => {
  return {
    ...rawPage.value,
    ...(rawPage.value.meta || {}),
  };
});

// 3. Surroundings remain the same
const { data: surround } = await useAsyncData(`${route.path}-surround`, () => {
  return queryCollectionItemSurroundings("docs", route.path, {
    fields: ["description"],
  });
});

// 4. Use the flattened 'page' object for SEO
const title = computed(() => page.value.seo?.title || page.value.title);
const description = computed(
  () => page.value.seo?.description || page.value.description
);

useSeoMeta({
  title: title.value,
  ogTitle: title.value,
  description: description.value,
  ogDescription: description.value,
});

defineOgImage("Saas", {
  title: title.value,
  description: description.value,
  headline: "Docs",
});
</script>

<template>
  <UPage v-if="page">
    <UPageHeader :title="page.title" :description="page.description" />

    <UPageBody>
      <ContentRenderer v-if="page.body" :value="page" />

      <USeparator v-if="surround?.length" />

      <UContentSurround :surround="surround" />
    </UPageBody>

    <template v-if="page?.body?.toc?.links?.length" #right>
      <UContentToc :links="page.body.toc.links" />
    </template>
  </UPage>
</template>
