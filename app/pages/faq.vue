<script setup lang="ts">
const config = useRuntimeConfig()

const { data: rawFaqs, pending } = await useAsyncData('public-faqs', () =>
  $fetch(`${config.public.apiBaseUrl}/v1/faqs`)
)

// Group FAQs by Category dynamically
const groupedFaqs = computed(() => {
  if (!rawFaqs.value) return []
  
  const groups = rawFaqs.value.reduce((acc: any, faq: any) => {
    if (!acc[faq.category]) acc[faq.category] = []
    acc[faq.category].push({ label: faq.question, content: faq.answer })
    return acc
  }, {})

  return Object.keys(groups).map(category => ({
    label: category.charAt(0).toUpperCase() + category.slice(1), // Capitalize
    key: category.toLowerCase(),
    questions: groups[category]
  }))
})

useSeoMeta({
  title: 'Frequently Asked Questions - TJ Tech',
  description: 'Find answers to common questions about TJ Tech products, digital skills, and support.'
})
</script>

<template>
  <UContainer>
    <UPageHeader 
      title="Frequently Asked Questions" 
      description="Everything you need to know about the platform and how it works." 
      class="py-[50px]" 
    />

    <UPageBody>
      <div v-if="pending" class="flex justify-center p-12">
        <UIcon name="i-heroicons-arrow-path" class="w-8 h-8 animate-spin text-primary" />
      </div>

      <div v-else>
        <!-- Render Tabs for Categories if there are multiple categories -->
        <UTabs 
          v-if="groupedFaqs.length > 1" 
          :items="groupedFaqs" 
          class="w-full"
          orientation="horizontal"
        >
          <template #content="{ item }">
            <UAccordion
              trailing-icon="i-heroicons-chevron-down"
              :items="item.questions"
              class="mt-6"
            />
          </template>
        </UTabs>

        <!-- Fallback if only 1 category exists -->
        <UAccordion
          v-else-if="groupedFaqs.length === 1"
          trailing-icon="i-heroicons-chevron-down"
          :items="groupedFaqs[0].questions"
        />
        
        <div v-else class="text-center text-gray-500 py-12">
          No FAQs available at this time.
        </div>
      </div>
    </UPageBody>
  </UContainer>
</template>