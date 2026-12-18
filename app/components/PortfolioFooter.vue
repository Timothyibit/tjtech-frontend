<script setup lang="ts">
const { footer } = useAppConfig()

const portfolioColumns = [
  {
    label: 'Portfolio',
    children: [
      { label: 'Overview', to: '/portfolio' },
      { label: 'Projects & Case Studies', to: '/portfolio/projects' },
      { label: 'About & Credentials', to: '/portfolio/about' },
      { label: 'Speaking & Workshops', to: '/portfolio/speaking' }
    ]
  },
  {
    label: 'T-J Technologies',
    children: [
      { label: 'Company Home', to: '/' },
      { label: 'Products & Store', to: '/products' },
      { label: 'Consulting & Pricing', to: '/pricing' },
      { label: 'Customer Support', to: '/chat' }
    ]
  },
  {
    label: 'Profiles & CV',
    children: [
      { label: 'Online CV (timothyibitoye.cv)', to: 'https://timothyibitoye.cv/', target: '_blank' },
      { label: 'LinkedIn', to: 'https://www.linkedin.com/in/timothyibit/', target: '_blank' },
      { label: 'Upwork', to: 'https://www.upwork.com/freelancers/~0126474bed9f28753e?mp_source=share', target: '_blank' },
      { label: 'Fiverr · Freelancer · GitHub', to: 'https://github.com/Timothyibit', target: '_blank' }
    ]
  }
]
</script>

<template>
  <footer class="border-t border-default bg-default mt-16">
    <div class="py-10 grid grid-cols-2 sm:grid-cols-3 gap-8">
      <div
        v-for="col in portfolioColumns"
        :key="col.label"
        class="min-w-0"
      >
        <h3 class="text-xs font-semibold uppercase tracking-wider text-highlighted mb-3">
          {{ col.label }}
        </h3>
        <ul class="space-y-2">
          <li
            v-for="item in col.children"
            :key="item.label"
          >
            <NuxtLink
              :to="item.to"
              :target="item.target"
              :rel="item.target === '_blank' ? 'noopener noreferrer' : undefined"
              class="text-sm text-muted hover:text-highlighted transition-colors inline-flex items-center gap-1"
            >
              <span>{{ item.label }}</span>
              <UIcon
                v-if="item.target === '_blank'"
                name="i-lucide-arrow-up-right"
                class="size-3.5 opacity-60 shrink-0"
              />
            </NuxtLink>
          </li>
        </ul>
      </div>
    </div>

    <div class="py-5 border-t border-default/60 flex flex-col sm:flex-row items-center justify-between gap-4">
      <p class="text-muted text-xs text-center sm:text-left">
        {{ footer.credits }} · Abuja, FCT, Nigeria
      </p>

      <div class="flex flex-wrap items-center justify-center gap-1">
        <template v-if="footer?.links">
          <UButton
            v-for="(link, index) of footer?.links"
            :key="index"
            v-bind="{ size: 'xs', color: 'neutral', variant: 'ghost', ...link }"
          />
        </template>
      </div>
    </div>
  </footer>
</template>
