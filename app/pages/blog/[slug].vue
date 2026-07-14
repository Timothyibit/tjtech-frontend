<script setup lang="ts">
import { computed } from 'vue'

const route = useRoute()
const config = useRuntimeConfig()

// 1. Fetch single article from Laravel and explicitly name it 'rawPost' to avoid collisions
const { data: rawPost, error } = await useAsyncData(`article-${route.params.slug}`, () =>
  $fetch(`${config.public.apiBaseUrl}/v1/articles/${route.params.slug}`)
)

if (error.value || !rawPost.value) {
  throw createError({ statusCode: 404, statusMessage: 'Post not found', fatal: true })
}

// 2. Safely map 'rawPost' into 'post' to fix the 1970 date bug
const post = computed(() => {
  const rawDate = rawPost.value.published_at || rawPost.value.created_at;
  return {
    ...rawPost.value,
    // Replace the space with 'T' to ensure cross-browser Date compatibility
    date: rawDate ? rawDate.replace(' ', 'T') : new Date().toISOString(),
    description: rawPost.value.excerpt
  }
})

// 3. Derived SEO
const title = post.value.title
const description = post.value.description

useSeoMeta({
  title,
  ogTitle: title,
  description,
  ogDescription: description
})

if (post.value.image?.src) {
  useSeoMeta({ ogImage: post.value.image.src })
} else {
  defineOgImage('Saas', { title, description, headline: 'Blog' })
}
</script>

<template>
  <UContainer v-if="post">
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
        <MDC v-if="post?.content" :value="post.content" />
      </UPageBody>
    </UPage>
  </UContainer>
</template>