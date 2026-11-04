<script setup lang="ts">
import { computed, watch } from 'vue'

const config = useRuntimeConfig()
const { activeFaqs, syncFaqsFromApi } = useTjStoreData()

// 1. Fetch FAQs directly from the Laravel Database API with fallback to shared store
const { data: rawFaqs, pending } = useAsyncData('landing-faqs', async () => {
  try {
    return await $fetch(`${config.public.apiBaseUrl}/v1/faqs`)
  } catch {
    return null
  }
}, { server: false, lazy: true })

watch(rawFaqs, (val) => {
  if (val) syncFaqsFromApi(val)
}, { immediate: true })

// 2. Group them by category to power the UTabs
const items = computed(() => {
  const list = activeFaqs.value || []
  if (!list.length) return []
  
  const groups = list.reduce((acc: any, faq: any) => {
    const cat = faq.category || 'General'
    if (!acc[cat]) acc[cat] = []
    acc[cat].push({ label: faq.question, content: faq.answer })
    return acc
  }, {})

  return Object.keys(groups).map(category => ({
    label: category.charAt(0).toUpperCase() + category.slice(1),
    key: category.toLowerCase(),
    questions: groups[category]
  }))
})

// UI styling exactly as you had it
const ui = {
  root: 'flex items-center gap-4 w-full',
  list: 'relative flex bg-transparent dark:bg-transparent gap-2 px-0',
  indicator: 'absolute top-[4px] duration-200 ease-out focus:outline-none rounded-lg bg-elevated/60',
  trigger: 'px-3 py-2 rounded-lg hover:bg-muted/50 data-[state=active]:text-highlighted data-[state=inactive]:text-muted',
  label: 'truncate'
}
</script>

<template>
  <UPageSection
    title="Frequently Asked Questions"
    description="Everything you need to know about TJ Tech."
    :ui="{
      container: 'px-0 pt-0! gap-4 sm:gap-4',
      title: 'text-left text-xl sm:text-xl lg:text-2xl font-medium',
      description: 'text-left mt-2 text-sm sm:text-md lg:text-sm text-muted'
    }"
  >
    <div v-if="pending && items.length === 0" class="flex justify-center py-8">
      <UIcon name="i-heroicons-arrow-path" class="w-6 h-6 animate-spin text-primary" />
    </div>

    <UTabs
      v-else
      :items="items"
      orientation="horizontal"
      :ui="ui"
    >
      <template #content="{ item }">
        <UAccordion
          trailing-icon="i-heroicons-plus"
          :items="item.questions"
          :unmount-on-hide="false"
          :ui="{
            item: 'border-none',
            trigger: 'mb-2 border-0 group px-4 transform-gpu rounded-lg bg-elevated/60 will-change-transform hover:bg-muted/50 text-base',
            trailingIcon: 'group-data-[state=closed]:rotate-0 group-data-[state=open]:rotate-135 text-base text-muted'
          }"
        >
          <template #body="{ item: _item }">
            <!-- Render the raw database text (or HTML) -->
            <div 
              class="px-4 pb-4 text-sm text-gray-600 dark:text-gray-400 prose dark:prose-invert max-w-none" 
              v-html="_item.content"
            ></div>
          </template>
        </UAccordion>
      </template>
    </UTabs>
  </UPageSection>
</template>