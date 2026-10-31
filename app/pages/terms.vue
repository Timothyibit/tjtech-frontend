<script setup lang="ts">
useSeoMeta({
  title: 'Terms of Service',
  description: 'Terms and conditions governing the use of T-J Tech products and services.'
})
</script>

<template>
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
    <div class="space-y-4 mb-8">
      <h1 class="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
        Terms of Service
      </h1>
      <p class="text-sm text-gray-500">Last updated: October 2026</p>
    </div>

    <div class="prose dark:prose-invert max-w-none space-y-6 text-gray-600 dark:text-gray-300">
      <section class="space-y-2">
        <h2 class="text-xl font-bold text-gray-900 dark:text-white">1. Agreement to Terms</h2>
        <p>
          By accessing or using the services, digital products, and platform provided by T-J Tech, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.
        </p>
      </section>

      <section class="space-y-2">
        <h2 class="text-xl font-bold text-gray-900 dark:text-white">2. Digital Products & Licenses</h2>
        <p>
          Upon purchasing digital templates, software, or technical assets from T-J Tech, you are granted a non-exclusive, non-transferable license to use the assets for personal and commercial projects in accordance with the specified license tier.
        </p>
      </section>

      <section class="space-y-2">
        <h2 class="text-xl font-bold text-gray-900 dark:text-white">3. User Accounts</h2>
        <p>
          You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree to notify us immediately of any unauthorized use.
        </p>
      </section>

      <section class="space-y-2">
        <h2 class="text-xl font-bold text-gray-900 dark:text-white">4. Payments & Refunds</h2>
        <p>
          All transactions are processed through authorized payment gateways (Paystack, Flutterwave, Squad). Due to the immediate delivery nature of downloadable digital software, refunds are handled in accordance with our refund policy.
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
