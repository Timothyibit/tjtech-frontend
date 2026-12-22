<script setup lang="ts">
import { MotionConfig } from 'motion-v'

const { site } = useSiteContent()
const about = computed(() => site.value.company.about)
const seo = computed(() => site.value.seo.about)

const title = computed(() => seo.value?.title || 'About T-J Technologies - Built For You')
const description = computed(() => seo.value?.description || about.value.description)

useSeoMeta({
  title,
  ogTitle: title,
  description,
  ogDescription: description
})
</script>

<template>
  <MotionConfig reduced-motion="user">
    <div class="overflow-x-clip">
      <UPageHero
        :headline="about.headline"
        :title="about.title"
        :description="about.description"
      >
        <template #top>
          <HeroBackground />
        </template>
        <p class="max-w-2xl mx-auto text-sm sm:text-base text-muted leading-relaxed -mt-4">
          {{ about.secondaryParagraph }}
        </p>
      </UPageHero>

      <!-- Vision, Mission, Philosophy -->
      <UContainer class="pb-16">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="rounded-2xl border border-default bg-default p-6">
            <p class="text-xs font-semibold uppercase tracking-wider text-primary">
              {{ about.visionTitle }}
            </p>
            <p class="text-lg font-semibold text-highlighted mt-2 leading-snug">
              {{ about.vision }}
            </p>
          </div>
          <div class="rounded-2xl border border-default bg-default p-6">
            <p class="text-xs font-semibold uppercase tracking-wider text-primary">
              {{ about.missionTitle }}
            </p>
            <p class="text-base text-highlighted mt-2 leading-relaxed">
              {{ about.mission }}
            </p>
          </div>
          <div class="rounded-2xl border border-default bg-elevated/40 p-6">
            <p class="text-xs font-semibold uppercase tracking-wider text-primary">
              {{ about.philosophyTitle }}
            </p>
            <h2 class="text-lg font-semibold text-highlighted mt-2">
              {{ about.philosophyHeading }}
            </h2>
            <p class="text-sm text-muted mt-1.5 leading-relaxed">
              {{ about.philosophy }}
            </p>
          </div>
        </div>
      </UContainer>

      <!-- Three Pillars -->
      <UPageSection
        :title="about.pillarsTitle"
        :description="about.pillarsDescription"
        class="bg-elevated/30 border-y border-default/60"
      >
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            v-for="pillar in about.pillars"
            :key="pillar.title"
            class="rounded-2xl border border-default bg-default p-6 flex flex-col"
          >
            <div class="flex items-center justify-between gap-2 mb-4">
              <div class="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <UIcon
                  :name="pillar.icon"
                  class="size-5"
                />
              </div>
              <span
                v-if="pillar.statusNote"
                class="text-xs text-muted"
              >
                {{ pillar.statusNote }}
              </span>
            </div>
            <h3 class="text-lg font-semibold text-highlighted">
              {{ pillar.title }}
            </h3>
            <p class="text-sm text-muted mt-2 leading-relaxed flex-1">
              {{ pillar.description }}
            </p>
            <NuxtLink
              v-if="pillar.to"
              :to="pillar.to"
              class="mt-4 text-xs font-medium text-primary hover:underline inline-flex items-center gap-1 self-start"
            >
              <span>Learn more</span>
              <UIcon
                name="i-lucide-arrow-right"
                class="size-3.5"
              />
            </NuxtLink>
          </div>
        </div>
      </UPageSection>

      <!-- Values -->
      <UPageSection
        :title="about.valuesTitle"
        :description="about.valuesDescription"
      >
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            v-for="val in about.values"
            :key="val.title"
            class="rounded-2xl border border-default bg-default p-6"
          >
            <UIcon
              :name="val.icon"
              class="size-5 text-primary mb-3"
            />
            <h3 class="text-base font-semibold text-highlighted">
              {{ val.title }}
            </h3>
            <p class="text-sm text-muted mt-1.5 leading-relaxed">
              {{ val.description }}
            </p>
          </div>
        </div>
      </UPageSection>

      <!-- Meet our Founder -->
      <UPageSection class="bg-elevated/30 border-t border-default/60">
        <div class="max-w-4xl mx-auto rounded-2xl border border-default bg-default p-6 sm:p-10 flex flex-col sm:flex-row items-center gap-8">
          <img
            :src="about.founderPortrait"
            :alt="about.founderName"
            width="160"
            height="160"
            loading="lazy"
            decoding="async"
            class="size-36 sm:size-40 rounded-2xl object-cover shrink-0 border border-default"
          >
          <div class="text-center sm:text-left space-y-3">
            <p class="text-xs font-semibold uppercase tracking-wider text-primary">
              {{ about.founderTitle }}
            </p>
            <h2 class="text-2xl font-bold text-highlighted">
              {{ about.founderName }}
            </h2>
            <p class="text-sm font-medium text-muted">
              {{ about.founderRole }}
            </p>
            <p class="text-sm text-muted leading-relaxed">
              {{ about.founderBio }}
            </p>
            <div class="pt-1 flex flex-wrap justify-center sm:justify-start gap-3">
              <UButton
                :label="about.founderCtaLabel"
                :to="about.founderCtaTo"
                color="primary"
                trailing-icon="i-lucide-arrow-right"
              />
              <UButton
                label="View Our Work"
                to="/work"
                color="neutral"
                variant="outline"
              />
            </div>
          </div>
        </div>
      </UPageSection>

      <!-- Closing CTA -->
      <UPageCTA
        :title="about.closingTitle"
        :description="about.closingDescription"
        variant="naked"
        :links="[
          { label: 'Explore Solutions', to: '/solutions', color: 'primary', variant: 'solid', icon: 'i-lucide-arrow-right', trailing: true },
          { label: 'Contact Us', to: '/contact', color: 'neutral', variant: 'subtle', icon: 'i-lucide-mail' }
        ]"
      />
    </div>
  </MotionConfig>
</template>
