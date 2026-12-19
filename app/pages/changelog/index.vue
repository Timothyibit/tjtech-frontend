<script setup lang="ts">
const { site } = useSiteContent()

const { data: rawVersions } = await useAsyncData(
  'versions',
  () => queryCollection('versions').all()
)

const page = computed(() => ({
  title: site.value.changelog.title,
  description: site.value.changelog.description
}))

const dbReleases = computed(() => {
  const list = site.value.changelog.releases || []
  return [...list].sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime())
})

const fallbackVersions = computed(() => {
  const mappedVersions = (rawVersions.value || []).map(v => ({
    ...v,
    ...(v.meta || {})
  }))
  return mappedVersions.sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime())
})

const title = computed(() => site.value.seo.whatsNew?.title || page.value.title)
const description = computed(() => site.value.seo.whatsNew?.description || page.value.description)

useSeoMeta({
  title,
  ogTitle: title,
  description,
  ogDescription: description
})

defineOgImage('Saas', {
  title: title.value || '',
  description: description.value || ''
})
</script>

<template>
  <UContainer>
    <UPageHeader
      :title="page.title"
      :description="page.description"
      class="py-[50px]"
    />

    <UPageBody>
      <UChangelogVersions v-if="dbReleases.length > 0">
        <UChangelogVersion
          v-for="(release, index) in dbReleases"
          :key="release.title + index"
          :title="release.title"
          :description="release.description"
          :date="release.displayDate || release.date"
          :badge="{ label: release.badge, color: 'primary', variant: 'subtle' }"
        >
          <template #body>
            <p class="text-sm text-muted leading-relaxed">
              {{ release.body }}
            </p>
          </template>
        </UChangelogVersion>
      </UChangelogVersions>

      <UChangelogVersions v-else>
        <UChangelogVersion
          v-for="(version, index) in fallbackVersions"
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
