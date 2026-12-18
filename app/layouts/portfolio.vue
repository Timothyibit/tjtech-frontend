<script setup lang="ts"></script>

<template>
  <div class="min-h-screen bg-default text-default">
    <PortfolioHeader :links="navLinks" />
    <UContainer class="sm:border-x border-default/70 pt-20 sm:pt-24">
      <slot />
      <PortfolioFooter />
    </UContainer>
  </div>
</template>
