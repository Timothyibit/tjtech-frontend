<script setup lang="ts">
import { MotionConfig } from 'motion-v'

const config = useRuntimeConfig()
const { site } = useSiteContent()
const toast = useToast()

const solutions = computed(() => site.value.solutions)
const seo = computed(() => site.value.seo.solutions)

const title = computed(() => seo.value?.title || 'Software & Technology Solutions - T-J Technologies')
const description = computed(() => seo.value?.description || solutions.value.description)

useSeoMeta({
  title,
  ogTitle: title,
  description,
  ogDescription: description
})

const form = reactive({
  name: '',
  email: '',
  organization: '',
  topic: 'Custom Software Development',
  budget: 'Not sure yet',
  timeline: 'Flexible / Exploring',
  details: '',
  website: ''
})

const fieldErrors = reactive<Record<string, string>>({})
const submitting = ref(false)
const submittedRef = ref<string | null>(null)
const submitError = ref('')

function prefillTopic(topic: string) {
  form.topic = topic
  if (import.meta.client) {
    const el = document.getElementById('enquiry')
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

function validate(): boolean {
  fieldErrors.name = ''
  fieldErrors.email = ''
  fieldErrors.details = ''
  if (form.name.trim().length < 2) {
    fieldErrors.name = 'Please enter your name.'
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    fieldErrors.email = 'Please enter a valid email address.'
  }
  if (form.details.trim().length < 10) {
    fieldErrors.details = 'Please share at least a short sentence about what you are building.'
  }
  return Object.keys(fieldErrors).length === 0
}

async function onSubmit() {
  submitError.value = ''
  if (!validate()) return

  submitting.value = true
  try {
    const res = await $fetch<{ reference: string, message?: string }>(
      `${config.public.apiBaseUrl}/v1/enquiries`,
      {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: {
          name: form.name.trim(),
          email: form.email.trim(),
          organization: form.organization.trim() || null,
          topic: form.topic,
          budget: form.budget,
          timeline: form.timeline,
          details: form.details.trim(),
          source: 'solutions_page',
          website: form.website
        }
      }
    )

    submittedRef.value = res.reference || 'RECEIVED'
    toast.add({
      title: 'Enquiry received',
      description: res.message || solutions.value.enquiryForm.successMessage,
      color: 'success'
    })
  } catch (err: unknown) {
    const fetchErr = err as { data?: { errors?: Record<string, string[]>, message?: string } }
    const serverErrors = fetchErr?.data?.errors
    if (serverErrors && typeof serverErrors === 'object') {
      for (const [k, msgs] of Object.entries(serverErrors)) {
        if (Array.isArray(msgs) && msgs[0]) {
          fieldErrors[k] = String(msgs[0])
        }
      }
    }
    submitError.value = fetchErr?.data?.message || solutions.value.enquiryForm.errorMessage
    toast.add({
      title: 'Could not send enquiry',
      description: submitError.value,
      color: 'error'
    })
  } finally {
    submitting.value = false
  }
}

function startAnotherEnquiry() {
  submittedRef.value = null
  submitError.value = ''
  form.details = ''
}
</script>

<template>
  <MotionConfig reduced-motion="user">
    <div class="overflow-x-clip">
      <UPageHero
        :headline="solutions.headline"
        :title="solutions.title"
        :description="solutions.description"
        :links="[
          {
            label: solutions.primaryCta.label,
            to: solutions.primaryCta.to,
            color: 'primary',
            variant: 'solid',
            size: 'xl',
            icon: solutions.primaryCta.icon,
            trailing: true
          },
          {
            label: solutions.secondaryCta.label,
            to: solutions.secondaryCta.to,
            color: 'neutral',
            variant: 'subtle',
            size: 'xl',
            icon: solutions.secondaryCta.icon
          }
        ]"
      >
        <template #top>
          <HeroBackground />
        </template>
      </UPageHero>

      <!-- ── 6 SERVICE CATEGORIES ── -->
      <UPageSection
        id="services"
        :title="solutions.servicesTitle"
        :description="solutions.servicesDescription"
      >
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Motion
            v-for="(service, idx) in solutions.services"
            :id="service.id"
            :key="service.id"
            :initial="{ opacity: 0, y: 14 }"
            :while-in-view="{ opacity: 1, y: 0 }"
            :viewport="{ once: true, amount: 'some' }"
            :transition="{ duration: 0.3, delay: (idx % 3) * 0.05, ease: [0.22, 1, 0.36, 1] }"
            class="scroll-mt-24 flex flex-col rounded-2xl border border-default bg-default p-6 transition-shadow hover:shadow-md"
          >
            <div class="flex items-center gap-3 mb-4">
              <div class="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <UIcon
                  :name="service.icon"
                  class="size-5"
                />
              </div>
              <h3 class="text-base font-semibold text-highlighted leading-snug">
                {{ service.title }}
              </h3>
            </div>

            <p class="text-sm text-muted leading-relaxed mb-4">
              {{ service.description }}
            </p>

            <ul class="space-y-2 mb-6 flex-1">
              <li
                v-for="bullet in service.bullets"
                :key="bullet"
                class="flex items-start gap-2 text-sm text-highlighted/90"
              >
                <UIcon
                  name="i-lucide-check"
                  class="size-4 text-primary shrink-0 mt-0.5"
                />
                <span>{{ bullet }}</span>
              </li>
            </ul>

            <UButton
              :label="service.buttonLabel"
              color="neutral"
              variant="subtle"
              size="sm"
              trailing-icon="i-lucide-arrow-right"
              class="self-start"
              @click="prefillTopic(service.topicValue)"
            />
          </Motion>
        </div>
      </UPageSection>

      <!-- ── 4-STEP PROCESS ── -->
      <UPageSection
        id="process"
        :headline="solutions.process.headline"
        :title="solutions.process.title"
        :description="solutions.process.description"
        class="bg-elevated/30 border-y border-default/60"
      >
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div
            v-for="step in solutions.process.steps"
            :key="step.step"
            class="rounded-2xl border border-default bg-default p-6"
          >
            <span class="text-xs font-semibold text-primary tabular-nums tracking-wider">
              {{ step.step }}
            </span>
            <h3 class="text-lg font-semibold text-highlighted mt-2 mb-2">
              {{ step.title }}
            </h3>
            <p class="text-sm text-muted leading-relaxed">
              {{ step.description }}
            </p>
          </div>
        </div>
      </UPageSection>

      <!-- ── INDUSTRIES LINKED TO REAL CASE STUDIES ── -->
      <UPageSection
        id="industries"
        :headline="solutions.industries.headline"
        :title="solutions.industries.title"
        :description="solutions.industries.description"
      >
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <div
            v-for="ind in solutions.industries.items"
            :key="ind.name"
            class="rounded-2xl border border-default bg-default p-5 flex flex-col gap-3"
          >
            <div class="flex items-center gap-2.5">
              <UIcon
                :name="ind.icon"
                class="size-5 text-primary shrink-0"
              />
              <h3 class="text-base font-semibold text-highlighted">
                {{ ind.name }}
              </h3>
            </div>
            <p class="text-sm text-muted leading-relaxed flex-1">
              {{ ind.description }}
            </p>
            <NuxtLink
              v-if="ind.projectSlug"
              :to="`/work/${ind.projectSlug}`"
              class="text-xs font-medium text-primary hover:underline inline-flex items-center gap-1 self-start"
            >
              <span>{{ ind.projectLabel || 'View Case Study' }}</span>
              <UIcon
                name="i-lucide-arrow-right"
                class="size-3.5"
              />
            </NuxtLink>
          </div>
        </div>
      </UPageSection>

      <!-- ── ENGAGEMENT & PRICING (#engagements) ── -->
      <UPageSection
        id="engagements"
        :headline="solutions.engagements.headline"
        :title="solutions.engagements.title"
        :description="solutions.engagements.description"
        class="bg-elevated/30 border-y border-default/60 scroll-mt-16"
      >
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div
            v-for="item in solutions.engagements.items"
            :key="item.title"
            class="rounded-2xl border p-6 flex flex-col bg-default transition-shadow hover:shadow-md"
            :class="item.highlight ? 'border-primary ring-1 ring-primary/30' : 'border-default'"
          >
            <h3 class="text-xl font-semibold text-highlighted">
              {{ item.title }}
            </h3>
            <p class="text-sm text-muted mt-2 leading-relaxed">
              {{ item.description }}
            </p>

            <div class="my-5 pt-4 border-t border-default/60">
              <p class="text-sm font-semibold text-highlighted">
                Custom Quote
              </p>
              <p class="text-xs text-muted mt-0.5">
                Scoped and priced by proposal
              </p>
            </div>

            <ul class="space-y-2.5 mb-6 flex-1">
              <li
                v-for="inc in item.inclusions"
                :key="inc"
                class="flex items-start gap-2 text-sm text-highlighted/90"
              >
                <UIcon
                  name="i-lucide-check"
                  class="size-4 text-primary shrink-0 mt-0.5"
                />
                <span>{{ inc }}</span>
              </li>
            </ul>

            <UButton
              :label="item.ctaLabel"
              :color="item.highlight ? 'primary' : 'neutral'"
              :variant="item.highlight ? 'solid' : 'outline'"
              block
              @click="prefillTopic(item.topicValue)"
            />
          </div>
        </div>

        <p class="text-center text-xs text-muted max-w-3xl mx-auto mt-6 leading-relaxed">
          {{ solutions.engagements.note }}
        </p>
      </UPageSection>

      <!-- ── PRICING FAQS ── -->
      <UPageSection
        :title="solutions.faq.title"
        :description="solutions.faq.description"
      >
        <UAccordion
          :items="solutions.faq.items"
          :unmount-on-hide="false"
          :default-value="['0']"
          type="multiple"
          class="max-w-3xl mx-auto"
          :ui="{
            trigger: 'text-base text-highlighted',
            body: 'text-base text-muted'
          }"
        />
      </UPageSection>

      <!-- ── VALIDATED PROJECT ENQUIRY FORM (#enquiry) ── -->
      <UPageSection
        id="enquiry"
        :headline="solutions.enquiryForm.headline"
        :title="solutions.enquiryForm.title"
        :description="solutions.enquiryForm.description"
        class="bg-elevated/30 border-t border-default/60 scroll-mt-16"
      >
        <div class="max-w-2xl mx-auto rounded-2xl border border-default bg-default p-6 sm:p-8 shadow-sm">
          <div
            v-if="submittedRef"
            class="py-6 text-center space-y-4"
            role="status"
            aria-live="polite"
          >
            <div class="size-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
              <UIcon
                name="i-lucide-check-circle-2"
                class="size-6"
              />
            </div>
            <h3 class="text-xl font-semibold text-highlighted">
              Enquiry received
            </h3>
            <p class="text-sm text-muted max-w-md mx-auto">
              {{ solutions.enquiryForm.successMessage }}
            </p>
            <p class="text-xs text-muted font-mono tabular-nums">
              Reference: {{ submittedRef }}
            </p>
            <div class="pt-2 flex flex-wrap justify-center gap-3">
              <UButton
                label="Explore Our Work"
                to="/work"
                color="primary"
                variant="subtle"
              />
              <UButton
                label="Send Another Enquiry"
                color="neutral"
                variant="ghost"
                @click="startAnotherEnquiry"
              />
            </div>
          </div>

          <form
            v-else
            novalidate
            class="space-y-5"
            @submit.prevent="onSubmit"
          >
            <input
              v-model="form.website"
              type="text"
              name="website"
              tabindex="-1"
              autocomplete="off"
              class="sr-only"
              aria-hidden="true"
            >

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <UFormField
                label="Full name"
                name="name"
                required
                :error="fieldErrors.name"
              >
                <UInput
                  v-model="form.name"
                  placeholder="Your name"
                  class="w-full"
                />
              </UFormField>

              <UFormField
                label="Email address"
                name="email"
                required
                :error="fieldErrors.email"
              >
                <UInput
                  v-model="form.email"
                  type="email"
                  placeholder="you@company.com"
                  class="w-full"
                />
              </UFormField>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <UFormField
                label="Organization (optional)"
                name="organization"
              >
                <UInput
                  v-model="form.organization"
                  placeholder="Company or team"
                  class="w-full"
                />
              </UFormField>

              <UFormField
                label="What do you need?"
                name="topic"
              >
                <USelect
                  v-model="form.topic"
                  :items="solutions.enquiryForm.topics"
                  class="w-full"
                />
              </UFormField>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <UFormField
                label="Estimated budget (optional)"
                name="budget"
              >
                <USelect
                  v-model="form.budget"
                  :items="solutions.enquiryForm.budgets"
                  class="w-full"
                />
              </UFormField>

              <UFormField
                label="Desired timeline (optional)"
                name="timeline"
              >
                <USelect
                  v-model="form.timeline"
                  :items="solutions.enquiryForm.timelines"
                  class="w-full"
                />
              </UFormField>
            </div>

            <UFormField
              label="Project details"
              name="details"
              required
              :error="fieldErrors.details"
              description="Share your goals, key features, or what you're looking to improve."
            >
              <UTextarea
                v-model="form.details"
                :rows="5"
                placeholder="Tell us about your project..."
                class="w-full"
              />
            </UFormField>

            <p
              v-if="submitError"
              role="alert"
              class="text-sm text-error"
            >
              {{ submitError }}
            </p>

            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <p class="text-xs text-muted">
                We respond to project enquiries directly. Never share passwords or payment PINs.
              </p>
              <UButton
                type="submit"
                :label="solutions.enquiryForm.buttonLabel"
                color="primary"
                size="lg"
                :loading="submitting"
                trailing-icon="i-lucide-send"
                class="whitespace-nowrap shrink-0"
              />
            </div>
          </form>
        </div>
      </UPageSection>
    </div>
  </MotionConfig>
</template>
