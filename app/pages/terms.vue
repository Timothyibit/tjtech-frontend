<script setup lang="ts">
const { site } = useSiteContent()
const doc = computed(() => site.value.legal.terms)
const brand = computed(() => site.value.brand)

useSeoMeta({
  title: computed(() => `Terms of Service - ${brand.value.registeredName}`),
  description: computed(() => doc.value.intro)
})
</script>

<template>
  <UContainer class="max-w-4xl py-12 lg:py-16">
    <div class="space-y-3 mb-8">
      <h1 class="text-3xl sm:text-4xl font-bold text-highlighted tracking-tight">
        {{ doc.title }}
      </h1>
      <p class="text-sm text-muted">
        {{ brand.registeredName }} ({{ brand.registrationNumber }}) · Last updated: {{ doc.updatedAt }}
      </p>
      <p class="text-base text-muted leading-relaxed pt-2">
        {{ doc.intro }}
      </p>
    </div>

    <div class="space-y-8 border-t border-default pt-8">
      <section
        v-for="section in doc.sections"
        :key="section.heading"
        class="space-y-2"
      >
        <h2 class="text-xl font-semibold text-highlighted">
          {{ section.heading }}
        </h2>
        <p class="text-sm sm:text-base text-muted leading-relaxed">
          {{ section.body }}
        </p>
      </section>
    </div>

    <div class="mt-10 pt-6 border-t border-default flex flex-wrap items-center gap-4 text-sm">
      <NuxtLink
        to="/privacy"
        class="text-muted hover:text-highlighted transition-colors"
      >
        Privacy Policy
      </NuxtLink>
      <NuxtLink
        to="/refunds"
        class="text-muted hover:text-highlighted transition-colors"
      >
        Refund Policy
      </NuxtLink>
      <NuxtLink
        to="/contact"
        class="text-primary font-medium hover:underline"
      >
        Contact Us
      </NuxtLink>
    </div>
  </UContainer>
</template>
