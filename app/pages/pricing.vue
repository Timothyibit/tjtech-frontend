<script setup lang="ts">
await navigateTo('/solutions#engagements', { replace: true, redirectCode: 301 })
</script>

<template>
  <UContainer class="py-24 text-center">
    <p class="text-sm text-muted">
      Redirecting to
      <NuxtLink
        to="/solutions#engagements"
        class="text-primary font-medium hover:underline"
      >
        Solutions &amp; Engagements
      </NuxtLink>
      …
    </p>
  </UContainer>
</template>
