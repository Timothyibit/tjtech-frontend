<script setup lang="ts">
import { MotionConfig } from 'motion-v'

const { site } = useSiteContent()

const home = computed(() => site.value.home)
const seo = computed(() => site.value.seo.home)

const title = computed(() => {
  const t = seo.value?.title || home.value.title || 'T-J Technologies - Technology for Everyone'
  return t.replace(/\[([^\]]+)\]\{[^}]+\}/g, '$1')
})
const description = computed(() => seo.value?.description || home.value.description)

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogImage: 'https://ui.nuxt.com/assets/templates/nuxt/saas-light.png'
})
const heroLinks = computed(() =>
  (home.value.heroLinks || []).map(l => ({
    ...l,
    to: l.to === '/pricing' ? '/solutions' : l.to
  }))
)

const ctaLinks = computed(() =>
  (home.value.cta?.links || []).map(l => ({
    ...l,
    to: l.to === '/pricing' ? '/solutions#enquiry' : l.to
  }))
)
</script>

<template>
  <MotionConfig reduced-motion="user">
    <div class="overflow-x-clip">
      <!-- ── ORIGINAL UPageHero WITH FLUID MOTION ── -->
      <UPageHero
        :title="home.title"
        :description="home.description"
        :links="(heroLinks as any)"
      >
        <template #top>
          <HeroBackground />
        </template>

        <template #title>
          <Motion
            :initial="{ opacity: 0, y: 12 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }"
          >
            <MDC
              :value="home.title"
              unwrap="p"
            />
          </Motion>
        </template>

        <template #description>
          <Motion
            :initial="{ opacity: 0, y: 10 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.38, delay: 0.08, ease: [0.22, 1, 0.36, 1] }"
          >
            <span>{{ home.description }}</span>
          </Motion>
        </template>

        <HomeEcosystemPreview />
      </UPageHero>

      <!-- ── THREE-INTENT ENTRY CUE (MASTER PLAN) ── -->
      <UContainer
        v-if="home.intentItems?.length"
        class="pt-10 pb-4 sm:pt-14"
      >
        <p class="text-center text-xs font-semibold uppercase tracking-wider text-muted mb-6">
          {{ home.intentHeading || 'What would you like to do?' }}
        </p>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Motion
            v-for="(intent, idx) in home.intentItems"
            :key="intent.title"
            :initial="{ opacity: 0, y: 12 }"
            :while-in-view="{ opacity: 1, y: 0 }"
            :viewport="{ once: true, amount: 'some' }"
            :transition="{ duration: 0.28, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }"
            class="flex flex-col rounded-2xl border border-default bg-default p-6 transition-all hover:shadow-md hover:-translate-y-0.5"
          >
            <div class="flex items-center gap-2.5 mb-3">
              <div class="size-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <UIcon
                  :name="intent.icon"
                  class="size-4.5"
                />
              </div>
              <span class="text-xs font-medium text-muted">
                {{ intent.eyebrow }}
              </span>
            </div>
            <h2 class="text-lg font-semibold text-highlighted leading-snug">
              {{ intent.title }}
            </h2>
            <p class="text-sm text-muted mt-1.5 leading-relaxed flex-1">
              {{ intent.description }}
            </p>
            <NuxtLink
              :to="intent.to"
              class="mt-4 text-sm font-medium text-primary hover:underline inline-flex items-center gap-1 self-start"
            >
              <span>{{ intent.ctaLabel }}</span>
              <UIcon
                name="i-lucide-arrow-right"
                class="size-4"
              />
            </NuxtLink>
          </Motion>
        </div>
      </UContainer>

      <!-- ── ORIGINAL UPageSection BLOCKS WITH ANIMATED VISUALS ── -->
      <UPageSection
        v-for="(section, index) in home.sections"
        :key="section.id || index"
        :title="section.title"
        :description="section.description"
        :orientation="section.orientation"
        :reverse="section.reverse"
        :features="(section.features as any)"
      >
        <HomeSectionVisual
          :label="index === 0 ? 'Three Connected Pillars' : 'Core Capabilities'"
          :features="section.features"
          :variant="index === 0 ? 'pillars' : 'solutions'"
        />
      </UPageSection>

      <!-- ── ORIGINAL UPageGrid SPOTLIGHT FEATURES ── -->
      <UPageSection
        v-if="home.features"
        :title="home.features.title"
        :description="home.features.description"
      >
        <UPageGrid class="lg:grid-cols-2">
          <Motion
            v-for="(item, index) in home.features.items"
            :key="item.title || index"
            :initial="{ opacity: 0, y: 14 }"
            :while-in-view="{ opacity: 1, y: 0 }"
            :viewport="{ once: true, amount: 'some' }"
            :transition="{ duration: 0.32, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }"
          >
            <UPageCard
              v-bind="(item as any)"
              spotlight
              class="h-full transition-transform duration-200 hover:-translate-y-0.5"
            />
          </Motion>
        </UPageGrid>
      </UPageSection>

      <!-- ── SELECTED CLIENT WORK (PRODUCT IMAGES + LIST / CARD / PACK SWITCHER) ── -->
      <UPageSection
        v-if="home.featuredWork?.items?.length"
        :headline="home.featuredWork.headline"
        :title="home.featuredWork.title"
        :description="home.featuredWork.description"
      >
        <HomeWorkCollection
          :items="home.featuredWork.items"
          :cta-label="home.featuredWork.ctaLabel || 'View Our Work'"
          :cta-to="home.featuredWork.ctaTo === '/portfolio/projects' ? '/work' : (home.featuredWork.ctaTo || '/work')"
        />
      </UPageSection>

      <!-- ── DUAL-LANE TILTED PRODUCT INTERFACE STRIP (DAYTAKE-INSPIRED, NO PROMO BADGES) ── -->
      <HomeWorkStrip />

      <!-- ── ORIGINAL UPageColumns TESTIMONIALS WITH SUBTLE HOVER TILT PLATE ── -->
      <UPageSection
        v-if="home.testimonials?.items?.length"
        id="testimonials"
        :headline="home.testimonials.headline"
        :title="home.testimonials.title"
        :description="home.testimonials.description"
      >
        <UPageColumns class="xl:columns-3">
          <Motion
            v-for="(testimonial, index) in home.testimonials.items"
            :key="testimonial.user?.name || index"
            :initial="{ opacity: 0, y: 14 }"
            :while-in-view="{ opacity: 1, y: 0 }"
            :viewport="{ once: true, amount: 'some' }"
            :transition="{ duration: 0.32, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }"
            class="group relative break-inside-avoid mb-5"
          >
            <div
              class="pointer-events-none absolute -inset-1 rounded-2xl opacity-0 blur-[1px] transition-all duration-300 group-hover:opacity-100"
              :class="index % 3 === 0
                ? 'bg-emerald-500/12 rotate-[1.2deg]'
                : index % 3 === 1
                  ? 'bg-sky-500/12 -rotate-[1.2deg]'
                  : 'bg-violet-500/12 rotate-[0.9deg]'"
              aria-hidden="true"
            />
            <UPageCard
              variant="subtle"
              :description="testimonial.quote"
              class="relative transition-transform duration-250 group-hover:-translate-y-1"
              :ui="{
                description:
                  'before:content-[open-quote] after:content-[close-quote]'
              }"
            >
              <template #footer>
                <UUser
                  v-bind="testimonial.user"
                  size="lg"
                />
              </template>
            </UPageCard>
          </Motion>
        </UPageColumns>
      </UPageSection>

      <USeparator />

      <!-- ── ORIGINAL UPageCTA WITH LazyStarsBg ── -->
      <Motion
        v-if="home.cta"
        :initial="{ opacity: 0, y: 16 }"
        :while-in-view="{ opacity: 1, y: 0 }"
        :viewport="{ once: true, amount: 'some' }"
        :transition="{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }"
      >
        <UPageCTA
          :title="home.cta.title"
          :description="home.cta.description"
          :links="(ctaLinks as any)"
          variant="naked"
          class="overflow-hidden"
        >
          <LazyStarsBg />
        </UPageCTA>
      </Motion>
    </div>
  </MotionConfig>
</template>
