<script setup lang="ts">
import { computed } from 'vue'

const route = useRoute()
const config = useRuntimeConfig()

// Fetch data on the client side to avoid the Node SSR connection crash
const { data: rawPost, pending, error } = await useAsyncData(`article-${route.params.slug}`, () =>
  $fetch(`${config.public.apiBaseUrl}/v1/articles/${route.params.slug}`),
  { server: false } 
)

// Safely map data and parse the JSON blocks
const post = computed(() => {
  if (!rawPost.value) return null

  const rawDate = rawPost.value.published_at || rawPost.value.created_at
  
  // Safety net to parse Laravel JSON strings into Vue Arrays
  let parsedContent = []
  if (Array.isArray(rawPost.value.content)) {
    parsedContent = rawPost.value.content
  } else if (typeof rawPost.value.content === 'string') {
    try {
      parsedContent = JSON.parse(rawPost.value.content)
    } catch (e) {
      parsedContent = []
    }
  }

  return {
    ...rawPost.value,
    content: parsedContent,
    date: rawDate ? rawDate.replace(' ', 'T') : new Date().toISOString(),
    description: rawPost.value.excerpt
  }
})

// Derived SEO
const title = computed(() => post.value?.title || 'Loading...')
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
  defineOgImage('Saas', { title: title.value, description: description.value, headline: 'Blog' })
}
</script>

<template>
  <UContainer>
    <ClientOnly>
      
      <!-- Loading State -->
      <div v-if="pending" class="py-12 space-y-8">
        <USkeleton class="h-12 w-3/4 rounded-lg" />
        <USkeleton class="h-6 w-1/2 rounded-lg" />
        <USkeleton class="h-96 w-full rounded-2xl mt-8" />
      </div>

      <!-- Error / 404 State -->
      <div v-else-if="error || !post" class="py-24 text-center">
        <h1 class="text-3xl font-bold text-gray-900 dark:text-white">Post not found</h1>
        <p class="text-gray-500 mt-4">The article you are looking for does not exist or is not published.</p>
        <UButton to="/blog" color="primary" variant="soft" class="mt-8">Back to Blog</UButton>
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