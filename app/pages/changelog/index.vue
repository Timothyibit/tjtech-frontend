<script setup lang="ts">
const route = useRoute();

// 1. Fetch raw data WITHOUT the .order() command to prevent SQLite crash
const { data: rawPage } = await useAsyncData("changelog", () =>
  queryCollection("changelog").first()
);

const { data: rawVersions } = await useAsyncData(
  "versions",
  () => queryCollection("versions").all() // <-- REMOVED .order()
);

// 2. Flatten page data
const page = computed(() => {
  if (!rawPage.value) return null;
  return {
    ...rawPage.value,
    ...(rawPage.value.meta || {}),
  };
});

// 3. Flatten and SORT the version list in JavaScript
const versions = computed(() => {
  const mappedVersions = (rawVersions.value || []).map((v) => ({
    ...v,
    ...(v.meta || {}),
  }));

  // Sort descending by date safely in JavaScript
  return mappedVersions.sort((a, b) => {
    const dateA = new Date(a.date || 0).getTime();
    const dateB = new Date(b.date || 0).getTime();
    return dateB - dateA;
  });
});

// 4. Derived SEO
const title = computed(() => page.value?.seo?.title || page.value?.title);
const description = computed(
  () => page.value?.seo?.description || page.value?.description
);

useSeoMeta({
  title: title.value || "Changelog",
  ogTitle: title.value || "Changelog",
  description: description.value || "Latest updates",
  ogDescription: description.value || "Latest updates",
});

defineOgImage("Saas", {
  title: title.value || "",
  description: description.value || "",
});
</script>

<template>
  <UContainer>
    <UPageHeader v-bind="page" class="py-[50px]" />

    <UPageBody>
      <UChangelogVersions>
        <UChangelogVersion
          v-for="(version, index) in versions"
          :key="index"
          v-bind="version"
        >
          <template #body>
            <ContentRenderer :value="version.body" />
          </template>
        </UChangelogVersion>
      </UChangelogVersions>
    </UPageBody>
  </UContainer>
</template>
