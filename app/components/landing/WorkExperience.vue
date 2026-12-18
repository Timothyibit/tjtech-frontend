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
          :transition="{ delay: 0.15 * index }"
          :in-view-options="{ once: true }"
          class="text-muted flex flex-wrap sm:flex-nowrap items-center gap-x-2 gap-y-1 min-w-0"
        >
          <p class="text-xs sm:text-sm tabular-nums whitespace-nowrap shrink-0">
            {{ experience.date }}
          </p>
          <USeparator class="hidden sm:block flex-1 min-w-4" />
          <ULink
            class="flex items-center gap-1.5 min-w-0 sm:ml-auto"
            :to="experience.company.url"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span class="text-xs sm:text-sm truncate">
              {{ experience.position }}
            </span>
            <div
              class="inline-flex items-center gap-1 shrink-0"
              :style="{ color: experience.company.color }"
            >
              <span class="text-xs sm:text-sm font-medium whitespace-nowrap">{{ experience.company.name }}</span>
              <UIcon
                :name="experience.company.logo"
                class="size-4 shrink-0"
              />
            </div>
          </ULink>
        </Motion>
      </div>
    </template>
  </UPageSection>
</template>
