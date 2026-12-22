<script setup lang="ts">
const config = useRuntimeConfig()
const { site } = useSiteContent()
const toast = useToast()

const contact = computed(() => site.value.company.contact)
const brand = computed(() => site.value.brand)
const seo = computed(() => site.value.seo.contact)

const title = computed(() => seo.value?.title || 'Contact T-J Technologies')
const description = computed(() => seo.value?.description || contact.value.description)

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
  topic: 'Project enquiries',
  details: '',
  website: ''
})

const fieldErrors = reactive<Record<string, string>>({})
const submitting = ref(false)
const submittedRef = ref<string | null>(null)
const submitError = ref('')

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
    fieldErrors.details = 'Please include a short message (at least 10 characters).'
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
          details: form.details.trim(),
          source: 'contact_page',
          website: form.website
        }
      }
    )

    submittedRef.value = res.reference || 'RECEIVED'
    toast.add({
      title: 'Message sent',
      description: contact.value.successMessage,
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
    submitError.value = fetchErr?.data?.message || contact.value.errorMessage
    toast.add({
      title: 'Could not send message',
      description: submitError.value,
      color: 'error'
    })
  } finally {
    submitting.value = false
  }
}

function resetForm() {
  submittedRef.value = null
  submitError.value = ''
  form.details = ''
}
</script>

<template>
  <div>
    <UPageHero
      :headline="contact.headline"
      :title="contact.title"
      :description="contact.description"
    >
      <template #top>
        <HeroBackground />
      </template>
    </UPageHero>

    <UContainer class="pb-20 max-w-5xl">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <!-- Contact Form -->
        <div class="lg:col-span-7 rounded-2xl border border-default bg-default p-6 sm:p-8 shadow-sm">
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
            <h2 class="text-xl font-semibold text-highlighted">
              Message received
            </h2>
            <p class="text-sm text-muted max-w-md mx-auto">
              {{ contact.successMessage }}
            </p>
            <p class="text-xs text-muted font-mono tabular-nums">
              Reference: {{ submittedRef }}
            </p>
            <UButton
              label="Send Another Message"
              color="neutral"
              variant="outline"
              @click="resetForm"
            />
          </div>

          <form
            v-else
            novalidate
            class="space-y-5"
            @submit.prevent="onSubmit"
          >
            <div>
              <h2 class="text-xl font-semibold text-highlighted">
                {{ contact.formTitle }}
              </h2>
              <p class="text-sm text-muted mt-1">
                {{ contact.formDescription }}
              </p>
            </div>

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
                label="Name"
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
                label="Email"
                name="email"
                required
                :error="fieldErrors.email"
              >
                <UInput
                  v-model="form.email"
                  type="email"
                  placeholder="you@example.com"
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
                label="Topic"
                name="topic"
              >
                <USelect
                  v-model="form.topic"
                  :items="contact.topics"
                  class="w-full"
                />
              </UFormField>
            </div>

            <UFormField
              label="Message"
              name="details"
              required
              :error="fieldErrors.details"
            >
              <UTextarea
                v-model="form.details"
                :rows="5"
                placeholder="How can we help?"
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

            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <p class="text-xs text-muted">
                Never share passwords, payment PINs or verification codes.
              </p>
              <UButton
                type="submit"
                :label="contact.buttonLabel"
                color="primary"
                size="lg"
                :loading="submitting"
                trailing-icon="i-lucide-send"
                class="whitespace-nowrap shrink-0"
              />
            </div>
          </form>
        </div>

        <!-- Side Cards -->
        <div class="lg:col-span-5 space-y-5">
          <div class="rounded-2xl border border-default bg-elevated/30 p-6 space-y-3">
            <div class="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <UIcon
                name="i-lucide-headphones"
                class="size-5"
              />
            </div>
            <h3 class="text-lg font-semibold text-highlighted">
              {{ contact.supportHeading }}
            </h3>
            <p class="text-sm text-muted leading-relaxed">
              {{ contact.supportDescription }}
            </p>
            <UButton
              :label="contact.supportCtaLabel"
              :to="contact.supportCtaTo"
              color="primary"
              variant="subtle"
              trailing-icon="i-lucide-arrow-right"
            />
          </div>

          <div class="rounded-2xl border border-default bg-default p-6 space-y-4">
            <div>
              <p class="text-xs text-muted">
                {{ contact.emailLabel }}
              </p>
              <a
                :href="`mailto:${brand.email}`"
                class="text-sm font-medium text-highlighted hover:text-primary transition-colors break-all"
              >
                {{ brand.email }}
              </a>
            </div>
            <div class="pt-3 border-t border-default/60">
              <p class="text-xs text-muted">
                Company
              </p>
              <p class="text-sm font-medium text-highlighted mt-0.5">
                {{ brand.registeredName }} · {{ brand.registrationNumber }}
              </p>
              <p class="text-xs text-muted mt-1">
                {{ contact.responseNote }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </UContainer>
  </div>
</template>
