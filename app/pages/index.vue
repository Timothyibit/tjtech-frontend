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
</script>

<template>
  <MotionConfig reduced-motion="user">
    <div class="overflow-x-clip">
      <!-- ── ORIGINAL UPageHero WITH FLUID MOTION ── -->
      <UPageHero
        :title="home.title"
        :description="home.description"
        :links="(home.heroLinks as any)"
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

      <!-- ── SELECTED CLIENT WORK (CLEAN ANIMATED CARDS — NO PROMO IMAGES ON HOME) ── -->
      <UPageSection
        v-if="home.featuredWork?.items?.length"
        :headline="home.featuredWork.headline"
        :title="home.featuredWork.title"
        :description="home.featuredWork.description"
      >
        <UPageGrid class="lg:grid-cols-2">
          <Motion
            v-for="(project, index) in home.featuredWork.items"
            :key="project.title"
            :initial="{ opacity: 0, y: 14 }"
            :while-in-view="{ opacity: 1, y: 0 }"
            :viewport="{ once: true, amount: 'some' }"
            :transition="{ duration: 0.32, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }"
          >
            <UPageCard
              :title="project.title"
              :description="project.description"
              :to="project.to"
              variant="subtle"
              spotlight
              icon="i-lucide-arrow-up-right"
              class="h-full transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40"
            />
          </Motion>
        </UPageGrid>

        <div class="flex justify-center pt-4">
          <UButton
            :to="home.featuredWork.ctaTo || '/portfolio/projects'"
            :label="home.featuredWork.ctaLabel || 'View Our Work'"
            color="neutral"
            variant="outline"
            trailing-icon="i-lucide-arrow-right"
          />
        </div>
      </UPageSection>

      <!-- ── ORIGINAL UPageColumns TESTIMONIALS ── -->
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
            class="break-inside-avoid mb-4"
          >
            <UPageCard
              variant="subtle"
              :description="testimonial.quote"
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
          :links="(home.cta.links as any)"
          variant="naked"
          class="overflow-hidden"
        >
          <LazyStarsBg />
        </UPageCTA>
      </Motion>
    </div>
  </MotionConfig>
</template>
