<script setup lang="ts">
import { computed, watch } from "vue";
import type { IndexCollectionItem } from "@nuxt/content";

defineProps<{
  page: IndexCollectionItem;
}>();

const config = useRuntimeConfig();
const { publishedArticles, syncArticlesFromApi } = useTjStoreData();

const { data: rawPosts } = useAsyncData("landing-articles", async () => {
  try {
    return await $fetch(`${config.public.apiBaseUrl}/v1/articles`);
  } catch {
    return null;
  }
}, { server: false, lazy: true });

watch(rawPosts, (val) => {
  if (val) syncArticlesFromApi(val);
}, { immediate: true });

const posts = computed(() => {
  return (publishedArticles.value || []).slice(0, 3).map((post: any) => ({
    title: post.title,
    description: post.excerpt || post.description,
    path: `/blog/${post.slug || post.id}`,
    date: post.published_at || post.date || new Date().toISOString(),
    image: post.image,
    authors: post.authors || [],
    badge: post.badge
  }));
});
</script>

<template>
  <UPageSection
    :title="page.blog.title"
    :description="page.blog.description"
    :ui="{
      container: 'px-0 pt-0! sm:gap-6 lg:gap-8',
      title: 'text-left text-xl sm:text-xl lg:text-2xl font-medium',
      description: 'text-left mt-2 text-sm sm:text-md lg:text-sm text-muted',
    }"
  >
    <UBlogPosts orientation="vertical" class="gap-4 lg:gap-y-4">
      <UBlogPost
        v-for="(post, index) in posts"
        :key="index"
        orientation="horizontal"
        variant="naked"
        v-bind="post"
        :to="post.path"
        :ui="{
          root: 'group relative lg:items-start lg:flex ring-0 hover:ring-0',
          body: 'px-0!',
          header: 'hidden',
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
