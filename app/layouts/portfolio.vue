<script setup lang="ts"></script>

<template>
  <div>
    <UContainer class="sm:border-x border-default pt-10">
      <PortfolioHeader :links="navLinks" />
      <slot />
      <PortfolioFooter />
    </UContainer>
  </div>
</template>
