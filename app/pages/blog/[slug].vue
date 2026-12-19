<script setup lang="ts">
import { computed } from 'vue'

const route = useRoute()
const config = useRuntimeConfig()
const { getArticleBySlugOrId, normalizeArticle } = useTjStoreData() as any

// Fetch data on the client side with fallback to shared store articles
const { data: rawPost, pending } = useAsyncData(`article-${route.params.slug}`, async () => {
  try {
    const res: any = await $fetch(`${config.public.apiBaseUrl}/v1/articles/${route.params.slug}`)
    return res?.data || res
  } catch {
    return null
  }
}, { server: false, lazy: true })

// Safely map data and parse the JSON blocks, falling back to shared store
const post = computed(() => {
  const source = (rawPost.value && rawPost.value.title)
    ? rawPost.value
    : getArticleBySlugOrId(route.params.slug as string)

  if (!source) return null

  const rawDate = source.published_at || source.created_at || source.date
  
  let parsedContent = []
  if (Array.isArray(source.content)) {
    parsedContent = source.content
  } else if (typeof source.content === 'string') {
    try {
      parsedContent = JSON.parse(source.content)
    } catch (e) {
      parsedContent = [{ id: 'rt-fallback', type: 'rich-text', content: source.content }]
    }
  }

  return {
    ...source,
    content: parsedContent,
    date: rawDate ? String(rawDate).replace(' ', 'T') : new Date().toISOString(),
    description: source.excerpt || source.description
  }
})

const error = computed(() => !pending.value && !post.value)

// Derived SEO
const title = computed(() => post.value?.title || 'Insights — T-J Technologies')
const description = computed(() => post.value?.description || '')

useSeoMeta({
  title,
  ogTitle: title,
  description,
  ogDescription: description
})

if (post.value?.image?.src) {
  useSeoMeta({ ogImage: post.value.image.src })
} else {
  defineOgImage('Saas', { title: title.value, description: description.value, headline: 'Insights' })
}
</script>

<template>
  <UContainer>
    <ClientOnly>
      
      <!-- Loading State -->
      <div v-if="pending && !post" class="py-12 space-y-8">
        <USkeleton class="h-12 w-3/4 rounded-lg" />
        <USkeleton class="h-6 w-1/2 rounded-lg" />
        <USkeleton class="h-96 w-full rounded-2xl mt-8" />
      </div>

      <!-- Error / 404 State -->
      <div v-else-if="error || !post" class="py-24 text-center">
        <h1 class="text-3xl font-bold text-gray-900 dark:text-white">Post not found</h1>
        <p class="text-gray-500 mt-4">The article you are looking for does not exist or is not published.</p>
        <UButton to="/blog" color="primary" variant="soft" class="mt-8">Back to Insights</UButton>
      </div>

      <!-- Success Render -->
      <div v-else>
        <UPageHeader
          :title="post.title"
          :description="post.description"
        >
          <template #headline>
            <UBadge
              v-if="post.badge"
              v-bind="post.badge"
              variant="subtle"
            />
            <span class="text-muted" v-if="post.badge">&middot;</span>
            <time v-if="post.date" class="text-muted">
              {{ new Date(post.date).toLocaleDateString('en', { year: 'numeric', month: 'short', day: 'numeric' }) }}
            </time>
          </template>

          <div class="flex flex-wrap items-center gap-3 mt-4" v-if="post.authors?.length">
            <UButton
              v-for="(author, index) in post.authors"
              :key="index"
              :to="author.to"
              color="neutral"
              variant="subtle"
              target="_blank"
              size="sm"
            >
              <UAvatar
                v-if="author.avatar"
                v-bind="author.avatar"
                alt="Author avatar"
                size="2xs"
              />
              {{ author.name }}
            </UButton>
          </div>
        </UPageHeader>

        <UPage>
          <UPageBody prose>
            <ArticleRenderer v-if="post.content && post.content.length > 0" :blocks="post.content" />
          </UPageBody>
        </UPage>
      </div>

      <!-- Server Fallback (Silences the Hydration Mismatch Warning) -->
      <template #fallback>
        <div class="py-12 space-y-8">
          <USkeleton class="h-12 w-3/4 rounded-lg" />
          <USkeleton class="h-6 w-1/2 rounded-lg" />
          <USkeleton class="h-96 w-full rounded-2xl mt-8" />
        </div>
      </template>

    </ClientOnly>
  </UContainer>
</template>