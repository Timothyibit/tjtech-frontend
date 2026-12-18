<script setup lang="ts">
interface ExperienceItem {
  date: string
  position: string
  company: {
    name: string
    url: string
    color?: string
    logo: string
  }
}

interface ExperiencePage {
  experience?: {
    title?: string
    items?: ExperienceItem[]
  }
}

defineProps<{
  page: ExperiencePage
}>()
</script>

<template>
  <UPageSection
    :title="page.experience?.title"
    :ui="{
      container: 'p-0! gap-4 sm:gap-4',
      title: 'text-left text-xl sm:text-xl lg:text-2xl font-medium',
      description: 'mt-2'
    }"
  >
    <template #description>
      <div class="flex flex-col gap-3">
        <Motion
          v-for="(experience, index) in page.experience?.items"
          :key="index"
          :initial="{ opacity: 0, transform: 'translateY(14px)' }"
          :while-in-view="{ opacity: 1, transform: 'translateY(0)' }"
          :transition="{ delay: 0.12 * index }"
          :in-view-options="{ once: true }"
          class="flex flex-col sm:flex-row sm:items-center justify-between gap-x-3 gap-y-0.5 py-2 border-b border-default/40 last:border-b-0 min-w-0"
        >
          <div class="min-w-0">
            <p class="text-sm font-medium text-highlighted leading-snug">
              {{ experience.position }}
            </p>
            <ULink
              class="inline-flex items-center gap-1 text-xs font-medium hover:underline mt-0.5"
              :style="{ color: experience.company.color }"
              :to="experience.company.url"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>{{ experience.company.name }}</span>
              <UIcon
                :name="experience.company.logo"
                class="size-3.5 shrink-0"
              />
            </ULink>
          </div>
          <p class="text-xs text-muted tabular-nums whitespace-nowrap shrink-0">
            {{ experience.date }}
          </p>
        </Motion>
      </div>
    </template>
  </UPageSection>
</template>
