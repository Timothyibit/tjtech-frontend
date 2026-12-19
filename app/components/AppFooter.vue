<script setup lang="ts">
const columns = [
  {
    label: 'Solutions',
    children: [
      { label: 'Store & Digital Products', to: '/products' },
      { label: 'Customer Support', to: '/chat' },
      { label: 'Docs & Guides', to: '/docs' },
      { label: 'Changelog', to: '/changelog' }
    ]
  },
  {
    label: 'Portfolio & Founder',
    children: [
      { label: 'About Timothy Ibitoye', to: '/portfolio' },
      { label: 'Selected Projects', to: '/portfolio/projects' },
      { label: 'Talks & Workshops', to: '/portfolio/speaking' },
      { label: 'Executive Bio & CV', to: '/portfolio/about' },
      { label: 'Consulting & Pricing', to: '/pricing' }
    ]
  },
  {
    label: 'Hire & Connect',
    children: [
      {
        label: 'LinkedIn Profile',
        to: 'https://www.linkedin.com/in/timothyibit/',
        target: '_blank'
      },
      {
        label: 'Upwork Profile',
        to: 'https://www.upwork.com/freelancers/~0126474bed9f28753e?mp_source=share',
        target: '_blank'
      },
      {
        label: 'Fiverr Gigs',
        to: 'https://www.fiverr.com/timothyibit',
        target: '_blank'
      },
      {
        label: 'Freelancer Profile',
        to: 'https://www.freelancer.com/u/timothyibit',
        target: '_blank'
      },
      {
        label: 'GitHub Repositories',
        to: 'https://github.com/Timothyibit',
        target: '_blank'
      }
    ]
  }
]

const toast = useToast()
const email = ref('')
const loading = ref(false)

function onSubmit() {
  if (!email.value.trim()) return
  loading.value = true
  toast.add({
    title: 'Subscribed!',
    description: 'You have been subscribed to T-J Technologies updates.',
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
        <!-- Side-by-side responsive link columns -->
        <div class="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-8">
          <div
            v-for="col in columns"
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
                  :target="item.target"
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

        <!-- Newsletter + Portfolio Callout -->
        <div class="lg:col-span-5 flex flex-col gap-5 lg:pl-6 lg:border-l border-default/60">
          <div>
            <div class="flex items-center justify-between gap-3 mb-2">
              <AppLogo class="h-6 w-auto shrink-0" />
              <NuxtLink
                to="/portfolio"
                class="text-xs font-medium text-primary hover:underline whitespace-nowrap shrink-0 inline-flex items-center gap-1"
              >
                Founder Portfolio
                <UIcon
                  name="i-lucide-arrow-right"
                  class="size-3.5"
                />
              </NuxtLink>
            </div>
            <p class="text-sm text-muted leading-relaxed">
              Human-centered software systems, AI solutions, and digital products built for organizations and individuals worldwide—digitally and on-site.
            </p>
          </div>

          <form @submit.prevent="onSubmit">
            <UFormField
              name="email"
              label="Subscribe to product & engineering updates"
              size="md"
            >
              <UInput
                v-model="email"
                type="email"
                required
                class="w-full"
                placeholder="you@company.com"
              >
                <template #trailing>
                  <UButton
                    type="submit"
                    size="xs"
                    color="neutral"
                    :loading="loading"
                    label="Subscribe"
                  />
                </template>
              </UInput>
            </UFormField>
          </form>
        </div>
      </div>

      <!-- Bottom Legal & Social Row -->
      <div class="mt-10 pt-6 border-t border-default/60 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p class="text-muted text-xs sm:text-sm text-center sm:text-left">
          T-J Technologies Limited · Built For You · Serving Clients Worldwide · © {{ new Date().getFullYear() }}
        </p>

        <div class="flex flex-wrap items-center justify-center gap-1">
          <UButton
            to="/portfolio"
            icon="i-lucide-briefcase"
            aria-label="Timothy Ibitoye Portfolio"
            color="neutral"
            variant="ghost"
            size="sm"
          />
          <UButton
            to="https://www.linkedin.com/in/timothyibit/"
            target="_blank"
            icon="i-simple-icons-linkedin"
            aria-label="Timothy Ibitoye on LinkedIn"
            color="neutral"
            variant="ghost"
            size="sm"
          />
          <UButton
            to="https://x.com/TJ_Technologies"
            target="_blank"
            icon="i-simple-icons-x"
            aria-label="T-J Technologies on X"
            color="neutral"
            variant="ghost"
            size="sm"
          />
          <UButton
            to="https://www.instagram.com/tj.technologies"
            target="_blank"
            icon="i-simple-icons-instagram"
            aria-label="T-J Technologies on Instagram"
            color="neutral"
            variant="ghost"
            size="sm"
          />
          <UButton
            to="https://www.upwork.com/freelancers/~0126474bed9f28753e?mp_source=share"
            target="_blank"
            icon="i-simple-icons-upwork"
            aria-label="Timothy Ibitoye on Upwork"
            color="neutral"
            variant="ghost"
            size="sm"
          />
          <UButton
            to="https://www.fiverr.com/timothyibit"
            target="_blank"
            icon="i-simple-icons-fiverr"
            aria-label="Timothy Ibitoye on Fiverr"
            color="neutral"
            variant="ghost"
            size="sm"
          />
          <UButton
            to="https://github.com/Timothyibit"
            target="_blank"
            icon="i-simple-icons-github"
            aria-label="Timothy Ibitoye on GitHub"
            color="neutral"
            variant="ghost"
            size="sm"
          />
        </div>
      </div>
    </UContainer>
  </footer>
</template>
