<script setup lang="ts">
import { computed, watch } from 'vue'
import type { PortfolioBlogSettings } from '~/types/portfolio'

interface BlogPostRaw {
  id?: string | number
  slug?: string
  title?: string
  excerpt?: string
  description?: string
  published_at?: string
  date?: string
  image?: string | { src: string }
  authors?: Array<Record<string, unknown>>
  badge?: string | { label: string }
}

interface BlogPage {
  blog?: Partial<PortfolioBlogSettings>
}

const props = defineProps<{
  page: BlogPage
}>()

const { publishedArticles, syncArticlesFromApi } = useTjStoreData()

const { data: rawPosts } = useAsyncData('landing-articles', async () => {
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

const posts = computed(() => {
  const all = (publishedArticles.value || []) as BlogPostRaw[]
  const seen = new Set<string>()
  const unique: BlogPostRaw[] = []

  for (const post of all) {
    const key = String(post.title || post.slug || post.id || '').trim().toLowerCase()
    if (!key || seen.has(key)) continue
    seen.add(key)
    unique.push(post)
  }

  const maxPosts = Math.max(1, Math.min(12, Number(props.page.blog?.maxPosts ?? 3)))
  const pinnedIds = Array.isArray(props.page.blog?.featuredArticleIds)
    ? props.page.blog.featuredArticleIds.map(id => String(id).trim()).filter(Boolean)
    : []
  const autoFallback = props.page.blog?.autoFallback !== false

  const chosen: BlogPostRaw[] = []

  if (pinnedIds.length > 0) {
    for (const pinnedKey of pinnedIds) {
      const match = unique.find(post =>
        String(post.id ?? '') === pinnedKey || String(post.slug ?? '') === pinnedKey
      )
      if (match && !chosen.includes(match)) {
        chosen.push(match)
      }
      if (chosen.length >= maxPosts) break
    }
  }

  if (chosen.length === 0 && autoFallback) {
    chosen.push(...unique.slice(0, maxPosts))
  } else if (chosen.length < maxPosts && autoFallback && pinnedIds.length === 0) {
    for (const item of unique) {
      if (!chosen.includes(item)) chosen.push(item)
      if (chosen.length >= maxPosts) break
    }
  }

  return chosen.slice(0, maxPosts).map(post => ({
    title: post.title,
    description: post.excerpt || post.description,
    path: `/blog/${post.slug || post.id}`,
    date: post.published_at || post.date || new Date().toISOString(),
    image: post.image,
    authors: post.authors || [],
    badge: post.badge
  }))
})
</script>

<template>
  <UPageSection
    v-if="posts.length > 0"
    :title="page.blog?.title || 'Insights & Perspectives'"
    :description="page.blog?.description || 'Exploring software engineering, emerging technologies, digital transformation and product innovation.'"
    :ui="{
      container: 'px-0 pt-0! sm:gap-6 lg:gap-8',
      title: 'text-left text-xl sm:text-xl lg:text-2xl font-medium',
      description: 'text-left mt-2 text-sm sm:text-md lg:text-sm text-muted max-w-2xl'
    }"
  >
    <UBlogPosts
      orientation="vertical"
      class="gap-4 lg:gap-y-4"
    >
      <UBlogPost
        v-for="(post, index) in posts"
        :key="post.path || index"
        orientation="horizontal"
        variant="naked"
        v-bind="post"
        :to="post.path"
        :ui="{
          root: 'group relative lg:items-start lg:flex ring-0 hover:ring-0',
          body: 'px-0!',
          header: 'hidden'
        }"
      >
        <template #footer>
          <UButton
            size="xs"
            variant="link"
            class="px-0 gap-0"
            label="Read Article"
          >
            <template #trailing>
              <UIcon
                name="i-lucide-arrow-right"
                class="size-4 text-primary transition-all opacity-0 group-hover:translate-x-1 group-hover:opacity-100"
              />
            </template>
          </UButton>
        </template>
      </UBlogPost>
    </UBlogPosts>
  </UPageSection>
</template>
