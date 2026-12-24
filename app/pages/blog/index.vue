<script setup lang="ts">
const { publishedArticles, syncArticlesFromApi } = useTjStoreData()
const { site } = useSiteContent()

const { data: rawPosts, pending } = useAsyncData('public-articles', async () => {
  try {
    const res = await $fetch<{ data?: unknown }>('/api/snapshot/articles')
    return res?.data ?? null
  } catch {
    return null
  }
}, {
  getCachedData: (key, nuxtApp) => nuxtApp.payload.data[key] ?? nuxtApp.static.data[key]
})

watch(rawPosts, (val) => {
  if (val) syncArticlesFromApi(val)
}, { immediate: true })

const page = computed(() => ({
  title: site.value.blog.title,
  description: site.value.blog.description
}))

const posts = computed(() => {
  const sourceList = publishedArticles.value || []

  return sourceList.map((post: Record<string, unknown>) => {
    const rawDate = post.published_at || post.created_at || post.date
    const formattedDate = rawDate ? String(rawDate).replace(' ', 'T') : new Date().toISOString()

    return {
      title: String(post.title || ''),
      description: String(post.excerpt || post.description || ''),
      path: `/blog/${post.slug || post.id}`,
      date: formattedDate,
      image: post.image as string | Record<string, unknown> | undefined,
      authors: (post.authors as Array<Record<string, unknown>>) || [],
      badge: post.badge as Record<string, unknown> | undefined
    }
  })
})

const seoTitle = computed(() => site.value.seo.insights?.title || page.value.title)
const seoDescription = computed(() => site.value.seo.insights?.description || page.value.description)

useSeoMeta({
  title: seoTitle,
  ogTitle: seoTitle,
  description: seoDescription,
  ogDescription: seoDescription
})

defineOgImage('Saas', { title: seoTitle.value, description: seoDescription.value })
</script>

<template>
  <UContainer>
    <UPageHeader
      :title="page.title"
      :description="page.description"
      class="py-[50px]"
    />

    <UPageBody>
      <div
        v-if="pending && (!posts || posts.length === 0)"
        class="space-y-8"
      >
        <USkeleton class="h-[300px] w-full rounded-xl" />
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-8">
          <USkeleton class="h-[250px] w-full rounded-xl" />
          <USkeleton class="h-[250px] w-full rounded-xl" />
        </div>
      </div>

      <UBlogPosts v-else>
        <UBlogPost
          v-for="(post, index) in posts"
          :key="index"
          :to="post.path"
          :title="post.title"
          :description="post.description"
          :image="post.image"
          :date="
            new Date(post.date).toLocaleDateString('en', {
              year: 'numeric',
              month: 'short',
              day: 'numeric'
            })
          "
          :authors="(post.authors as any)"
          :badge="(post.badge as any)"
          :orientation="index === 0 ? 'horizontal' : 'vertical'"
          :class="[index === 0 && 'col-span-full']"
          variant="naked"
          :ui="{
            description: 'line-clamp-2'
          }"
        />
      </UBlogPosts>
    </UPageBody>
  </UContainer>
</template>
