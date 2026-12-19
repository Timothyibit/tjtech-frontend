<script setup lang="ts">
interface Certification {
  title: string
  issuer: string
  issued: string
  credentialId: string
  verifyUrl?: string
}

interface StackGroup {
  label: string
  value: string
}

interface CredentialsPage {
  credentialsMeta?: {
    title?: string
    description?: string
  }
  education?: {
    institution: string
    degree: string
    period: string
    highlights: string
  }
  certifications?: Certification[]
  stack?: StackGroup[]
}

defineProps<{
  page: CredentialsPage
}>()
</script>

<template>
  <UPageSection
    v-if="page.certifications?.length || page.education || page.stack?.length"
    :title="page.credentialsMeta?.title || 'Education & Professional Credentials'"
    :description="page.credentialsMeta?.description || 'A foundation in Computer Science complemented by industry-recognized technical training and professional certifications across software engineering, artificial intelligence, cloud computing and cybersecurity.'"
    :ui="{
      container: 'px-0 pt-0! gap-6',
      title: 'text-left text-xl sm:text-xl lg:text-2xl font-medium',
      description: 'text-left mt-2 text-sm sm:text-md lg:text-sm text-muted'
    }"
  >
    <div
      v-if="page.education"
      class="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-5 border-b border-default/70"
    >
      <div>
        <h3 class="text-base font-semibold text-highlighted">
          {{ page.education.degree }} — {{ page.education.institution }}
        </h3>
        <p class="text-xs sm:text-sm text-muted mt-0.5">
          {{ page.education.highlights }}
        </p>
      </div>
      <span class="text-xs text-muted tabular-nums whitespace-nowrap shrink-0">
        {{ page.education.period }}
      </span>
    </div>

    <div
      v-if="page.certifications?.length"
      class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
    >
      <div
        v-for="(cert, idx) in page.certifications"
        :key="`${cert.title}-${idx}`"
        class="p-4 rounded-lg bg-elevated/50 border border-default/70 flex flex-col justify-between gap-2"
      >
        <div>
          <p class="text-[11px] text-muted tabular-nums">
            {{ cert.issuer }} · {{ cert.issued }}
          </p>
          <h4 class="text-sm font-semibold text-highlighted mt-1 leading-snug">
            {{ cert.title }}
          </h4>
        </div>
        <div class="flex items-center justify-between gap-2">
          <p class="text-[11px] text-muted truncate">
            {{ cert.credentialId }}
          </p>
          <NuxtLink
            v-if="cert.verifyUrl"
            :to="cert.verifyUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="text-[11px] font-medium text-primary hover:underline shrink-0"
          >
            Verify
          </NuxtLink>
        </div>
      </div>
    </div>

    <div
      v-if="page.stack?.length"
      class="pt-4 border-t border-default/70 grid grid-cols-1 md:grid-cols-3 gap-4"
    >
      <div
        v-for="(group, idx) in page.stack"
        :key="`${group.label}-${idx}`"
        class="space-y-1"
      >
        <p class="text-xs font-semibold text-highlighted">
          {{ group.label }}
        </p>
        <p class="text-xs text-muted leading-relaxed">
          {{ group.value }}
        </p>
      </div>
    </div>
  </UPageSection>
</template>
