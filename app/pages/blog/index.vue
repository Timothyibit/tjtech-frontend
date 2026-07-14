<script setup lang="ts">
const config = useRuntimeConfig();

// Added { server: false } and a pending state so the UI doesn't render blanks
const { data: rawPosts, pending } = await useAsyncData("public-articles", () =>
  $fetch(`${config.public.apiBaseUrl}/v1/articles`),
  { server: false }
);

const page = {
  title: "Blog & News",
  description: "The latest updates, tutorials, and technological insights from TJ Tech.",
};

const posts = computed(() => {
  if (!rawPosts.value) return [];
  
  return rawPosts.value.map((post: any) => {
    // Ensure cross-browser compatibility for the date string before passing it to the UI
    const rawDate = post.published_at || post.created_at;
    const formattedDate = rawDate ? rawDate.replace(' ', 'T') : new Date().toISOString();

    return {
      title: post.title,
      description: post.excerpt,
      path: `/blog/${post.slug}`,
      date: formattedDate,
      image: post.image,
      authors: post.authors || [],
      badge: post.badge,
    };
  });
});

useSeoMeta({
  title: page.title,
  ogTitle: page.title,
  description: page.description,
  ogDescription: page.description,
});

defineOgImage("Saas", { title: page.title, description: page.description });
</script>

<template>
  <UContainer>
    <UPageHeader v-bind="page" class="py-[50px]" />

    <UPageBody>
      <div v-if="pending" class="space-y-8">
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
              day: 'numeric',
            })
          "
          :authors="post.authors"
          :badge="post.badge"
          :orientation="index === 0 ? 'horizontal' : 'vertical'"
          :class="[index === 0 && 'col-span-full']"
          variant="naked"
          :ui="{
            description: 'line-clamp-2',
          }"
        />
      </UBlogPosts>
    </UPageBody>
  </UContainer>
</template>