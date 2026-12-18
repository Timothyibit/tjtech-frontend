<script setup lang="ts">
export interface PreviewProject {
  title: string
  category?: string
  role?: string
  description?: string
  impact?: string
  image?: string
  screenshots?: string[]
  url?: string
  tags?: string[]
  date?: string
}

defineProps<{
  projects: PreviewProject[]
}>()

const emit = defineEmits<{
  'view-project': [project: PreviewProject]
}>()

function isSquareGameImage(project: PreviewProject): boolean {
  return Boolean(project.image && project.image.includes('/game'))
}
</script>

<template>
  <UPageSection
    title="Selected Projects"
    description="Real-world platforms, mobile apps, and digital systems engineered for clients and communities."
    :ui="{
      container: 'px-0 pt-0! gap-6',
      title: 'text-left text-xl sm:text-xl lg:text-2xl font-medium',
      description: 'text-left mt-2 text-sm sm:text-md lg:text-sm text-muted'
    }"
  >
    <div class="flex flex-col gap-6">
      <UPageCard
        v-for="(project, index) in projects"
        :key="project.title"
        orientation="horizontal"
        variant="naked"
        :reverse="index % 2 === 1"
        class="group"
        :ui="{
          wrapper: 'max-sm:order-last'
        }"
      >
        <template #leading>
          <span class="text-xs text-muted tabular-nums">
            {{ project.category }} · {{ new Date(project.date || Date.now()).getFullYear() }}
          </span>
        </template>

        <template #title>
          <span class="text-base sm:text-lg font-semibold text-highlighted">
            {{ project.title }}
          </span>
        </template>

        <template #description>
          <p class="text-sm text-muted leading-relaxed">
            {{ project.description }}
          </p>
        </template>

        <template #footer>
          <div class="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              class="text-sm text-primary font-medium inline-flex items-center gap-1 hover:underline cursor-pointer"
              @click="emit('view-project', project)"
            >
              <span>View More</span>
              <UIcon
                name="i-lucide-arrow-right"
                class="size-4 transition-transform group-hover:translate-x-0.5"
              />
            </button>
            <NuxtLink
              v-if="project.url"
              :to="project.url"
              :target="project.url.startsWith('http') ? '_blank' : undefined"
              rel="noopener noreferrer"
              class="text-xs text-muted hover:text-highlighted inline-flex items-center gap-1"
            >
              <span>Live Link</span>
              <UIcon
                name="i-lucide-arrow-up-right"
                class="size-3.5"
              />
            </NuxtLink>
          </div>
        </template>

        <button
          type="button"
          class="w-full h-48 sm:h-52 rounded-lg overflow-hidden border border-default cursor-pointer block"
          :class="isSquareGameImage(project) ? 'bg-[#262626]' : 'bg-muted'"
          @click="emit('view-project', project)"
        >
          <img
            :src="project.image"
            :alt="project.title"
            class="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
            :class="isSquareGameImage(project) ? 'object-contain p-2' : 'object-cover object-top'"
          >
        </button>
      </UPageCard>
    </div>

    <div class="pt-2">
      <UButton
        to="/portfolio/projects"
        label="Explore All Projects"
        variant="outline"
        color="neutral"
        trailing-icon="i-lucide-arrow-right"
      />
    </div>
  </UPageSection>
</template>
