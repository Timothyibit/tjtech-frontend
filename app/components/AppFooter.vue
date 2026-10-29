<script setup lang="ts">
const columns = [{
  label: 'Solutions',
  children: [{
    label: 'Store & Digital Products',
    to: '/products'
  }, {
    label: 'AI Support Assistant',
    to: '/chat'
  }, {
    label: 'Docs & API Guides',
    to: '/docs'
  }, {
    label: 'Changelog',
    to: '/changelog'
  }]
}, {
  label: 'Company',
  children: [{
    label: 'About Timothy Ibitoye',
    to: '/portfolio/about'
  }, {
    label: 'Portfolio & Projects',
    to: '/portfolio/projects'
  }, {
    label: 'Technical Talks',
    to: '/portfolio/speaking'
  }, {
    label: 'Consulting & Pricing',
    to: '/pricing'
  }]
}, {
  label: 'Connect',
  children: [{
    label: 'Upwork Profile',
    to: 'https://www.upwork.com/freelancers/~0126474bed9f28753e?mp_source=share',
    target: '_blank'
  }, {
    label: 'Fiverr Gigs',
    to: 'https://www.fiverr.com/users/timothyibit/seller_dashboard',
    target: '_blank'
  }, {
    label: 'LinkedIn Network',
    to: 'https://www.linkedin.com/company/t-j-tech',
    target: '_blank'
  }, {
    label: 'GitHub Repositories',
    to: 'https://github.com/Timothyibit',
    target: '_blank'
  }]
}]

const toast = useToast()
const email = ref('')
const loading = ref(false)

function onSubmit() {
  loading.value = true
  toast.add({
    title: 'Subscribed!',
    description: 'You have been subscribed to T-J Technologies newsletter.',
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

  <UFooter :ui="{ top: 'border-b border-default' }">
    <template #top>
      <UContainer>
        <UFooterColumns :columns="columns">
          <template #right>
            <form @submit.prevent="onSubmit">
              <UFormField
                name="email"
                label="Subscribe to T-J Technologies newsletter"
                size="lg"
              >
                <UInput
                  v-model="email"
                  type="email"
                  class="w-full"
                  placeholder="Enter your email"
                >
                  <template #trailing>
                    <UButton
                      type="submit"
                      size="xs"
                      color="neutral"
                      label="Subscribe"
                    />
                  </template>
                </UInput>
              </UFormField>
            </form>
          </template>
        </UFooterColumns>
      </UContainer>
    </template>

    <template #left>
      <p class="text-muted text-sm">
        T-J Technologies Limited (RC: 9232247) • Federal Capital Territory - Abuja, Nigeria • BUILT FOR YOU • © {{ new Date().getFullYear() }}
      </p>
    </template>

    <template #right>
      <UButton
        to="https://www.linkedin.com/company/t-j-tech"
        target="_blank"
        icon="i-simple-icons-linkedin"
        aria-label="T-J Tech on LinkedIn"
        color="neutral"
        variant="ghost"
      />
      <UButton
        to="https://x.com/TJ_Technologies"
        target="_blank"
        icon="i-simple-icons-x"
        aria-label="T-J Tech on X"
        color="neutral"
        variant="ghost"
      />
      <UButton
        to="https://www.instagram.com/tj.technologies"
        target="_blank"
        icon="i-simple-icons-instagram"
        aria-label="T-J Tech on Instagram"
        color="neutral"
        variant="ghost"
      />
      <UButton
        to="https://www.facebook.com/share/18ecEd5Mdz/"
        target="_blank"
        icon="i-simple-icons-facebook"
        aria-label="T-J Tech on Facebook"
        color="neutral"
        variant="ghost"
      />
      <UButton
        to="https://www.upwork.com/freelancers/~0126474bed9f28753e?mp_source=share"
        target="_blank"
        icon="i-simple-icons-upwork"
        aria-label="Timothy Ibitoye on Upwork"
        color="neutral"
        variant="ghost"
      />
      <UButton
        to="https://github.com/Timothyibit"
        target="_blank"
        icon="i-simple-icons-github"
        aria-label="Timothy Ibitoye on GitHub"
        color="neutral"
        variant="ghost"
      />
    </template>
  </UFooter>
</template>
