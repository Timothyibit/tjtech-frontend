<script setup lang="ts">
import { computed, watch } from 'vue'

interface FaqQuestion {
  label: string
  content: string
}

interface FaqCategory {
  title: string
  questions: FaqQuestion[]
}

interface FaqPage {
  faq?: {
    title?: string
    description?: string
    categories?: FaqCategory[]
  }
}

const props = defineProps<{
  page?: FaqPage
}>()

const hasLocalFaq = computed(() => Boolean(props.page?.faq?.categories?.length))

const { activeFaqs, syncFaqsFromApi } = useTjStoreData()

const { data: rawFaqs, pending } = useAsyncData('landing-faqs', async () => {
  if (hasLocalFaq.value) return null
  try {
    const res = await $fetch<{ data?: unknown }>('/api/snapshot/faqs')
    return res?.data ?? null
  } catch {
    return null
  }
}, {
  getCachedData: (key, nuxtApp) => nuxtApp.payload.data[key] ?? nuxtApp.static.data[key]
})

watch(rawFaqs, (val) => {
  if (val) syncFaqsFromApi(val)
}, { immediate: true })

const items = computed(() => {
  if (hasLocalFaq.value) {
    return (props.page?.faq?.categories || []).map(cat => ({
      label: cat.title,
      key: cat.title.toLowerCase().replace(/\s+/g, '-'),
      questions: cat.questions
    }))
  }

  const list = activeFaqs.value || []
  if (!list.length) return []

  const groups = list.reduce((acc: Record<string, FaqQuestion[]>, faq: { category?: string, question: string, answer: string }) => {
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
    :title="page?.faq?.title || 'Frequently Asked Questions'"
    :description="page?.faq?.description || 'Everything you need to know about working with Timothy Ibitoye and T-J Technologies.'"
    :ui="{
      container: 'px-0 pt-0! gap-4 sm:gap-4',
      title: 'text-left text-xl sm:text-xl lg:text-2xl font-medium',
      description: 'text-left mt-2 text-sm sm:text-md lg:text-sm text-muted'
    }"
  >
    <div
      v-if="pending && items.length === 0"
      class="flex justify-center py-8"
    >
      <UIcon
        name="i-heroicons-arrow-path"
        class="w-6 h-6 animate-spin text-primary"
      />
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
            <div class="px-4 pb-4 text-sm text-muted leading-relaxed">
              {{ _item.content }}
            </div>
          </template>
        </UAccordion>
      </template>
    </UTabs>
  </UPageSection>
</template>
