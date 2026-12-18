<script setup lang="ts">
interface HeroImage {
  src: string
  alt: string
  fit?: 'cover' | 'contain'
}

interface HeroPage {
  title?: string
  tagline?: string
  description?: string
  hero?: {
    links?: Array<Record<string, unknown>>
    images?: HeroImage[]
    availabilityLabel?: string
  }
}

const { footer, global } = useAppConfig()

defineProps<{
  page: HeroPage
}>()

const emit = defineEmits<{
  'select-image': [image: HeroImage, index: number]
}>()
</script>

<template>
  <UPageHero
    :ui="{
      headline: 'flex items-center justify-center',
      title: 'text-shadow-md max-w-2xl mx-auto',
      description: 'max-w-2xl mx-auto',
      links: 'mt-4 flex-col justify-center items-center'
    }"
  >
    <template #headline>
      <Motion
        :initial="{
          scale: 1.08,
          opacity: 0,
          filter: 'blur(16px)'
        }"
        :animate="{
          scale: 1,
          opacity: 1,
          filter: 'blur(0px)'
        }"
        :transition="{
          duration: 0.6,
          delay: 0.1
        }"
      >
        <div class="size-24 sm:size-28 rounded-full overflow-hidden ring-2 ring-default ring-offset-4 ring-offset-bg bg-elevated mx-auto shadow-sm">
          <img
            :src="global.picture?.light"
            :alt="global.picture?.alt"
            class="w-full h-full object-cover object-[50%_15%]"
          >
        </div>
      </Motion>
    </template>

    <template #title>
      <Motion
        :initial="{
          scale: 1.06,
          opacity: 0,
          filter: 'blur(16px)'
        }"
        :animate="{
          scale: 1,
          opacity: 1,
          filter: 'blur(0px)'
        }"
        :transition="{
          duration: 0.6,
          delay: 0.15
        }"
      >
        <span class="block">{{ page.title }}</span>
        <span
          v-if="page.tagline"
          class="block text-sm sm:text-base font-medium text-primary tracking-normal mt-2.5 text-shadow-none"
        >
          {{ page.tagline }}
        </span>
      </Motion>
    </template>

    <template #description>
      <Motion
        :initial="{
          scale: 1.04,
          opacity: 0,
          filter: 'blur(12px)'
        }"
        :animate="{
          scale: 1,
          opacity: 1,
          filter: 'blur(0px)'
        }"
        :transition="{
          duration: 0.6,
          delay: 0.25
        }"
      >
        {{ page.description }}
      </Motion>
    </template>

    <template #links>
      <Motion
        :initial="{
          scale: 1.04,
          opacity: 0,
          filter: 'blur(10px)'
        }"
        :animate="{
          scale: 1,
          opacity: 1,
          filter: 'blur(0px)'
        }"
        :transition="{
          duration: 0.6,
          delay: 0.35
        }"
      >
        <div
          v-if="page.hero?.links"
          class="flex flex-wrap items-center justify-center gap-2"
        >
          <UButton v-bind="page.hero.links[0]" />
          <UButton
            v-if="page.hero.links[1]"
            v-bind="page.hero.links[1]"
          />
          <UButton
            :color="global.available ? 'success' : 'error'"
            variant="ghost"
            class="gap-2"
            :to="global.available ? global.meetingLink : ''"
            :target="global.available ? '_blank' : undefined"
            :label="global.available ? (page.hero?.availabilityLabel || 'Available for Projects & Strategic Collaborations') : 'Not available at the moment'"
          >
            <template #leading>
              <span class="relative flex size-2">
                <span
                  class="absolute inline-flex size-full rounded-full opacity-75"
                  :class="global.available ? 'bg-success animate-ping' : 'bg-error'"
                />
                <span
                  class="relative inline-flex size-2 scale-90 rounded-full"
                  :class="global.available ? 'bg-success' : 'bg-error'"
                />
              </span>
            </template>
          </UButton>
        </div>
      </Motion>

      <div class="gap-x-3 inline-flex flex-wrap justify-center mt-4">
        <Motion
          v-for="(link, index) of footer?.links"
          :key="index"
          :initial="{
            scale: 1.08,
            opacity: 0,
            filter: 'blur(12px)'
          }"
          :animate="{
            scale: 1,
            opacity: 1,
            filter: 'blur(0px)'
          }"
          :transition="{
            duration: 0.5,
            delay: 0.4 + index * 0.06
          }"
        >
          <UButton
            v-bind="{ size: 'md', color: 'neutral', variant: 'ghost', ...link }"
          />
        </Motion>
      </div>
    </template>

    <UMarquee
      pause-on-hover
      class="py-2 -mx-4 sm:-mx-12 lg:-mx-16 [--duration:45s]"
    >
      <Motion
        v-for="(img, index) in page.hero?.images"
        :key="img.src"
        :initial="{
          scale: 1.06,
          opacity: 0,
          filter: 'blur(12px)'
        }"
        :animate="{
          scale: 1,
          opacity: 1,
          filter: 'blur(0px)'
        }"
        :transition="{
          duration: 0.5,
          delay: Math.min(index * 0.08, 0.5)
        }"
      >
        <button
          type="button"
          class="group block rounded-lg overflow-hidden border border-default shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          :class="[
            index % 2 === 0 ? '-rotate-2' : 'rotate-2',
            img.fit === 'contain' ? 'bg-[#262626]' : 'bg-muted'
          ]"
          @click="emit('select-image', img, index)"
        >
          <img
            :src="img.src"
            :alt="img.alt"
            class="w-[234px] h-[234px] transition-transform duration-300 group-hover:scale-105"
            :class="img.fit === 'contain' ? 'object-contain p-2' : 'object-cover object-top'"
          >
        </button>
      </Motion>
    </UMarquee>
  </UPageHero>
</template>
