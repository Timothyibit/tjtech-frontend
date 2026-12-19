<script setup lang="ts">
import { computed } from 'vue'
import type { PortfolioFooterConfig, PortfolioImage, PortfolioLink, PortfolioProfile } from '~/types/portfolio'

interface HeroPage {
  title?: string
  tagline?: string
  description?: string
  profile?: PortfolioProfile
  footerLinks?: PortfolioFooterConfig
  hero?: {
    links?: PortfolioLink[]
    images?: PortfolioImage[]
    availabilityLabel?: string
    unavailableLabel?: string
  }
}

const { footer, global } = useAppConfig()

const props = defineProps<{
  page: HeroPage
}>()

const emit = defineEmits<{
  'select-image': [image: PortfolioImage, index: number]
}>()

const portraitSrc = computed(() => props.page.profile?.portraitLight || global.picture?.light || '/assets/aistudio/timothy_photo_66d453d4.jpg')
const portraitAlt = computed(() => props.page.profile?.portraitAlt || global.picture?.alt || 'Timothy Ibitoye')
const isAvailable = computed(() => props.page.profile?.available ?? global.available ?? true)
const meetingLink = computed(() => props.page.profile?.meetingLink || global.meetingLink || '')
const availabilityText = computed(() => {
  if (isAvailable.value) {
    return props.page.hero?.availabilityLabel || props.page.profile?.availabilityLabel || 'Available for Projects & Strategic Collaborations'
  }
  return props.page.hero?.unavailableLabel || props.page.profile?.unavailableLabel || 'Not available at the moment'
})

const socialLinks = computed(() => {
  const list = props.page.footerLinks?.links
  if (Array.isArray(list) && list.length > 0) {
    return list.map(link => ({
      'icon': link.icon || 'i-lucide-link',
      'to': link.to,
      'target': link.target || undefined,
      'aria-label': link.ariaLabel || link.label || link.to
    }))
  }
  return footer?.links || []
})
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
            :src="portraitSrc"
            :alt="portraitAlt"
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
          <UButton
            v-for="(cta, idx) in page.hero.links"
            :key="`${cta.label}-${idx}`"
            :label="cta.label"
            :to="cta.to"
            :target="cta.target || undefined"
            :color="cta.color || (idx === 0 ? 'primary' : 'neutral')"
            :variant="cta.variant || (idx === 0 ? 'solid' : 'subtle')"
            :icon="cta.icon || undefined"
          />
          <UButton
            :color="isAvailable ? 'success' : 'error'"
            variant="ghost"
            class="gap-2"
            :to="isAvailable ? meetingLink : undefined"
            :target="isAvailable && meetingLink.startsWith('http') ? '_blank' : undefined"
            :label="availabilityText"
          >
            <template #leading>
              <span class="relative flex size-2">
                <span
                  class="absolute inline-flex size-full rounded-full opacity-75"
                  :class="isAvailable ? 'bg-success animate-ping' : 'bg-error'"
                />
                <span
                  class="relative inline-flex size-2 scale-90 rounded-full"
                  :class="isAvailable ? 'bg-success' : 'bg-error'"
                />
              </span>
            </template>
          </UButton>
        </div>
      </Motion>

      <div class="gap-x-3 inline-flex flex-wrap justify-center mt-4">
        <Motion
          v-for="(link, index) of socialLinks"
          :key="`${link.to}-${index}`"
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
        :key="`${img.src}-${index}`"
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
