<script setup lang="ts">
const { site } = useSiteContent()
const footer = computed(() => site.value.footer)

const toast = useToast()
const email = ref('')
const loading = ref(false)

function onSubmit() {
  const cleaned = email.value.trim()
  if (!cleaned || !cleaned.includes('@')) {
    toast.add({
      title: footer.value.newsletter.invalidMessage,
      color: 'warning'
    })
    return
  }
  loading.value = true
  toast.add({
    title: 'Subscribed!',
    description: footer.value.newsletter.successMessage,
    color: 'success'
  })
  email.value = ''
  loading.value = false
}
</script>

<template>
  <USeparator
    icon="i-lucide-shield-check"
    class="h-px"
  />

  <footer class="bg-default border-t border-default/60">
    <UContainer class="py-12 lg:py-14">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-start">
        <!-- Side-by-side responsive 4-column link grid -->
        <div class="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-8">
          <div
            v-for="col in footer.columns"
            :key="col.label"
            class="min-w-0"
          >
            <h3 class="text-sm font-semibold text-highlighted tracking-tight mb-3.5">
              {{ col.label }}
            </h3>
            <ul class="space-y-2.5">
              <li
                v-for="item in col.children"
                :key="item.label"
              >
                <NuxtLink
                  :to="item.to"
                  :target="item.target || undefined"
                  :rel="item.target === '_blank' ? 'noopener noreferrer' : undefined"
                  class="text-sm text-muted hover:text-highlighted transition-colors inline-flex items-center gap-1 leading-snug"
                >
                  <span>{{ item.label }}</span>
                  <UIcon
                    v-if="item.target === '_blank'"
                    name="i-lucide-arrow-up-right"
                    class="size-3.5 shrink-0 opacity-60"
                  />
                </NuxtLink>
              </li>
            </ul>
          </div>
        </div>

        <!-- Newsletter + Founder Portfolio Callout -->
        <div class="lg:col-span-4 flex flex-col gap-5 lg:pl-6 lg:border-l border-default/60">
          <div>
            <div class="flex items-center justify-between gap-3 mb-2">
              <AppLogo class="h-6 w-auto shrink-0" />
              <NuxtLink
                to="/portfolio"
                class="text-xs font-medium text-primary hover:underline whitespace-nowrap shrink-0 inline-flex items-center gap-1"
              >
                {{ footer.portfolioLinkLabel }}
                <UIcon
                  name="i-lucide-arrow-right"
                  class="size-3.5"
                />
              </NuxtLink>
            </div>
            <p class="text-xs font-medium text-highlighted mb-1">
              {{ footer.tagline }}
            </p>
            <p class="text-sm text-muted leading-relaxed">
              {{ footer.description }}
            </p>
          </div>

          <form @submit.prevent="onSubmit">
            <UFormField
              name="email"
              :label="footer.newsletter.heading"
              :description="footer.newsletter.description"
              size="md"
            >
              <UInput
                v-model="email"
                type="email"
                required
                class="w-full"
                :placeholder="footer.newsletter.placeholder"
              >
                <template #trailing>
                  <UButton
                    type="submit"
                    size="xs"
                    color="neutral"
                    :loading="loading"
                    :label="footer.newsletter.buttonLabel"
                  />
                </template>
              </UInput>
            </UFormField>
          </form>
        </div>
      </div>

      <!-- Bottom Legal & Social Row -->
      <div class="mt-10 pt-6 border-t border-default/60 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div class="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-center sm:text-left">
          <p class="text-muted text-xs sm:text-sm">
            {{ footer.legalLine }} · © {{ new Date().getFullYear() }}
          </p>
          <div class="flex items-center justify-center sm:justify-start gap-3">
            <NuxtLink
              v-for="link in footer.legalLinks"
              :key="link.label"
              :to="link.to"
              class="text-xs text-muted hover:text-highlighted transition-colors"
            >
              {{ link.label }}
            </NuxtLink>
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-center gap-1">
          <UButton
            v-for="social in footer.socials"
            :key="social.ariaLabel"
            :to="social.to"
            :target="social.target || undefined"
            :icon="social.icon"
            :aria-label="social.ariaLabel"
            color="neutral"
            variant="ghost"
            size="sm"
          />
        </div>
      </div>
    </UContainer>
  </footer>
</template>
