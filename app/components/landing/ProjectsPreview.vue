<script setup lang="ts">
export interface PreviewProject {
  id?: string
  title: string
  category?: string
  role?: string
  description?: string
  impact?: string
  image?: string
  fit?: 'cover' | 'contain'
  screenshots?: string[]
  url?: string
  tags?: string[]
  date?: string
}

withDefaults(defineProps<{
  projects: PreviewProject[]
  title?: string
  description?: string
  exploreAllLabel?: string
}>(), {
  title: 'Delivered Digital Solutions',
  description: 'A curated selection of web platforms, mobile applications and software systems developed for businesses, communities and institutions.',
  exploreAllLabel: 'Explore All Case Studies'
})

const emit = defineEmits<{
  'view-project': [project: PreviewProject]
}>()

function isContainFit(project: PreviewProject): boolean {
  return project.fit === 'contain' || Boolean(project.image && project.image.includes('/game'))
}
</script>

<template>
  <UPageSection
    :title="title"
    :description="description"
    :ui="{
      container: 'px-0 pt-0! gap-8',
      title: 'text-left text-xl sm:text-xl lg:text-2xl font-medium',
      description: 'text-left mt-2 text-sm sm:text-md lg:text-sm text-muted max-w-2xl'
    }"
  >
    <div class="divide-y divide-default/60">
      <article
        v-for="(project, index) in projects"
        :key="project.id || project.title"
        class="group py-8 first:pt-2 last:pb-2 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center"
      >
        <div
          class="lg:col-span-6 space-y-3 min-w-0 order-2"
          :class="index % 2 === 1 ? 'lg:order-2' : 'lg:order-1'"
        >
          <p class="text-xs text-muted tabular-nums">
            {{ project.category }} · {{ new Date(project.date || Date.now()).getFullYear() }}
          </p>

          <h3 class="text-lg sm:text-xl font-semibold text-highlighted leading-snug">
            {{ project.title }}
          </h3>

          <p class="text-sm text-muted leading-relaxed">
            {{ project.description }}
          </p>

          <p
            v-if="project.impact"
            class="text-xs sm:text-sm text-highlighted/90 leading-relaxed"
          >
            <span class="font-medium">Impact:</span> {{ project.impact }}
          </p>

          <div class="flex flex-wrap items-center gap-5 pt-2">
            <button
              type="button"
              class="text-sm text-primary font-medium inline-flex items-center gap-1 hover:underline cursor-pointer"
              @click="emit('view-project', project)"
            >
              <span>View Case Study</span>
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
              class="text-xs sm:text-sm text-muted hover:text-highlighted inline-flex items-center gap-1"
            >
              <span>Visit Website</span>
              <UIcon
                name="i-lucide-arrow-up-right"
                class="size-3.5"
              />
            </NuxtLink>
          </div>
        </div>

        <div
          class="lg:col-span-6 w-full min-w-0 order-1"
          :class="index % 2 === 1 ? 'lg:order-1' : 'lg:order-2'"
        >
          <button
            type="button"
            class="block w-full aspect-[16/10] rounded-xl overflow-hidden border border-default shadow-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            :class="isContainFit(project) ? 'bg-[#262626]' : 'bg-muted'"
            @click="emit('view-project', project)"
          >
            <img
              :src="project.image"
              :alt="project.title"
              class="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
              :class="isContainFit(project) ? 'object-contain p-3' : 'object-cover object-top'"
            >
          </button>
        </div>
      </article>
    </div>

    <div class="pt-4">
      <UButton
        to="/portfolio/projects"
        :label="exploreAllLabel"
        variant="outline"
        color="neutral"
        trailing-icon="i-lucide-arrow-right"
      />
    </div>
  </UPageSection>
</template>
