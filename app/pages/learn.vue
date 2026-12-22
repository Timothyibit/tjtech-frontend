<script setup lang="ts">
import { MotionConfig } from 'motion-v'

const config = useRuntimeConfig()
const { site } = useSiteContent()
const toast = useToast()

const learn = computed(() => site.value.learn)
const seo = computed(() => site.value.seo.learn)

const title = computed(() => seo.value?.title || 'Digital Courses & Practical Skills - T-J Technologies')
const description = computed(() => seo.value?.description || learn.value.description)

useSeoMeta({
  title,
  ogTitle: title,
  description,
  ogDescription: description
})

const email = ref('')
const website = ref('')
const loading = ref(false)
const feedback = ref<{ type: 'success' | 'info' | 'error', text: string } | null>(null)

async function onSubmit() {
  feedback.value = null
  const cleaned = email.value.trim()
  if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
    feedback.value = { type: 'error', text: learn.value.invalidMessage }
    return
  }

  loading.value = true
  try {
    const res = await $fetch<{ status: string, already_subscribed?: boolean, message?: string }>(
      `${config.public.apiBaseUrl}/v1/subscribers`,
      {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: {
          email: cleaned,
          topic: 'learning',
          source: 'learn_prelaunch',
          website: website.value
        }
      }
    )

    if (res?.already_subscribed) {
      const msg = res.message || learn.value.existingMessage
      feedback.value = { type: 'info', text: msg }
      toast.add({ title: msg, color: 'info' })
    } else {
      const msg = learn.value.successMessage
      feedback.value = { type: 'success', text: msg }
      toast.add({ title: 'Updates enabled', description: msg, color: 'success' })
      email.value = ''
    }
  } catch (err: unknown) {
    const fetchErr = err as { data?: { errors?: { email?: string[] }, message?: string } }
    const msg = fetchErr?.data?.errors?.email?.[0]
      || fetchErr?.data?.message
      || 'We couldn\'t save your email right now. Please try again.'
    feedback.value = { type: 'error', text: msg }
    toast.add({ title: 'Request failed', description: msg, color: 'error' })
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <MotionConfig reduced-motion="user">
    <div class="overflow-x-clip">
      <UPageHero
        :headline="learn.headline"
        :title="learn.title"
        :description="learn.description"
      >
        <template #top>
          <HeroBackground />
        </template>

        <div class="max-w-xl mx-auto mt-4">
          <div class="rounded-2xl border border-default bg-default/90 backdrop-blur-sm p-6 sm:p-8 shadow-sm text-left">
            <h2 class="text-lg font-semibold text-highlighted">
              {{ learn.optInHeading }}
            </h2>
            <p class="text-sm text-muted mt-1 leading-relaxed">
              {{ learn.prelaunchNotice }}
            </p>

            <form
              novalidate
              class="mt-5 space-y-3"
              @submit.prevent="onSubmit"
            >
              <input
                v-model="website"
                type="text"
                name="website"
                tabindex="-1"
                autocomplete="off"
                class="sr-only"
                aria-hidden="true"
              >

              <div class="flex flex-col sm:flex-row gap-2.5">
                <UInput
                  v-model="email"
                  type="email"
                  size="lg"
                  required
                  class="flex-1"
                  :placeholder="learn.emailPlaceholder"
                  aria-label="Email address for learning updates"
                />
                <UButton
                  type="submit"
                  size="lg"
                  color="primary"
                  :loading="loading"
                  :label="learn.buttonLabel"
                  class="whitespace-nowrap shrink-0"
                />
              </div>

              <p class="text-xs text-muted">
                {{ learn.optInDescription }}
              </p>

              <p
                v-if="feedback"
                role="status"
                aria-live="polite"
                class="text-sm font-medium pt-1"
                :class="feedback.type === 'success' ? 'text-primary' : feedback.type === 'info' ? 'text-muted' : 'text-error'"
              >
                {{ feedback.text }}
              </p>
            </form>
          </div>
        </div>
      </UPageHero>

      <UPageSection
        :title="learn.pillarsTitle"
        :description="learn.pillarsDescription"
      >
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            v-for="pillar in learn.pillars"
            :key="pillar.title"
            class="rounded-2xl border border-default bg-default p-6"
          >
            <div class="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
              <UIcon
                :name="pillar.icon"
                class="size-5"
              />
            </div>
            <h3 class="text-base font-semibold text-highlighted">
              {{ pillar.title }}
            </h3>
            <p class="text-sm text-muted mt-2 leading-relaxed">
              {{ pillar.description }}
            </p>
          </div>
        </div>

        <div class="mt-12 text-center">
          <p class="text-xs font-semibold uppercase tracking-wider text-muted mb-3">
            {{ learn.topicsTitle }}
          </p>
          <p class="text-sm text-highlighted">
            {{ learn.topics.join(' · ') }}
          </p>
          <div class="mt-8 flex flex-wrap justify-center gap-3">
            <UButton
              :label="learn.secondaryCta.label"
              :to="learn.secondaryCta.to"
              color="neutral"
              variant="outline"
              :icon="learn.secondaryCta.icon"
            />
            <UButton
              label="Explore Custom Solutions"
              to="/solutions"
              color="neutral"
              variant="ghost"
              trailing-icon="i-lucide-arrow-right"
            />
          </div>
        </div>
      </UPageSection>
    </div>
  </MotionConfig>
</template>
