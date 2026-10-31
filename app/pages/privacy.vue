<script setup lang="ts">
useSeoMeta({
  title: 'Privacy Policy',
  description: 'How T-J Tech collects, protects, and handles your personal information.'
})
</script>

<template>
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
    <div class="space-y-4 mb-8">
      <h1 class="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
        Privacy Policy
      </h1>
      <p class="text-sm text-gray-500">Last updated: October 2026</p>
    </div>

    <div class="prose dark:prose-invert max-w-none space-y-6 text-gray-600 dark:text-gray-300">
      <section class="space-y-2">
        <h2 class="text-xl font-bold text-gray-900 dark:text-white">1. Information We Collect</h2>
        <p>
          We collect information you provide directly to us when creating an account, updating your profile, or purchasing products, including your name, email address, and order transaction details.
        </p>
      </section>

      <section class="space-y-2">
        <h2 class="text-xl font-bold text-gray-900 dark:text-white">2. Authentication & Third-Party Providers</h2>
        <p>
          When you choose to authenticate using Google or GitHub OAuth, we receive authorized profile data (name, email address, avatar) strictly to set up your account and maintain your session. We do not access private repositories or personal files.
        </p>
      </section>

      <section class="space-y-2">
        <h2 class="text-xl font-bold text-gray-900 dark:text-white">3. Data Security & Storage</h2>
        <p>
          Your personal data is encrypted in transit and securely stored. We never sell or rent your personal information to third parties.
        </p>
      </section>

      <section class="space-y-2">
        <h2 class="text-xl font-bold text-gray-900 dark:text-white">4. Your Rights</h2>
        <p>
          You have the right to review, update, or permanently delete your account and associated personal data at any time via your Account Settings.
        </p>
      </section>

      <div class="pt-6 border-t border-gray-200 dark:border-gray-800">
        <NuxtLink to="/login" class="text-primary text-sm font-semibold hover:underline inline-flex items-center gap-1.5">
          <UIcon name="i-lucide-arrow-left" class="w-4 h-4" />
          Return to platform
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
