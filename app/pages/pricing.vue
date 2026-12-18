<script setup lang="ts">
import { ref, computed } from 'vue'

const config = useRuntimeConfig()
const { addToCart, isInCart, toggleCart } = useCart()
const { activeProducts, syncProductsFromApi } = useTjStoreData()

// 1. Fetch raw data from CMS
const { data: rawPage } = await useAsyncData("pricing", () =>
  queryCollection("pricing").first()
)

// 2. Fetch live store products to integrate real-time products with fallback to shared store
const { data: remoteProducts } = useAsyncData('pricing-store-products', async () => {
  try {
    return await $fetch(`${config.public.apiBaseUrl}/v1/products`)
  } catch {
    return null
  }
}, { server: false, lazy: true })

watch(remoteProducts, (val) => {
  if (val) syncProductsFromApi(val)
}, { immediate: true })

const products = computed(() => activeProducts.value)

// Flatten the data so the template can see page.plans, page.faq, etc.
const page = computed(() => {
  if (!rawPage.value) return null
  return {
    ...rawPage.value,
    ...(rawPage.value?.meta || {})
  }
})

// Derived SEO properties
const title = computed(() => page.value?.seo?.title || page.value?.title)
const description = computed(
  () => page.value?.seo?.description || page.value?.description
)

useSeoMeta({
  title,
  ogTitle: title,
  description,
  ogDescription: description
})

defineOgImage("Saas", { title: title.value, description: description.value })

const isYearly = ref("0")
const items = ref([
  { label: "Fixed Projects", value: "0" },
  { label: "Monthly Retainers", value: "1" }
])

const formatPrice = (price: number | string, currency: string) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD'
  }).format(Number(price))
}
</script>

<template>
  <div v-if="page">
    <UPageHero :title="page.title" :description="page.description">
      <template #links>
        <UTabs
          v-model="isYearly"
          :items="items"
          color="neutral"
          size="xs"
          class="w-64"
          :ui="{
            list: 'ring ring-accented rounded-full',
            indicator: 'rounded-full',
            trigger: 'w-1/2',
          }"
        />
      </template>
    </UPageHero>

    <!-- ── INTEGRATED LIVE STORE PRODUCTS (USING TEMPLATE UPageGrid & UPageCard) ── -->
    <UContainer v-if="products && products.length" class="mb-16">
      <div class="text-center max-w-xl mx-auto mb-8">
        <UBadge label="Digital Products & Skills" color="primary" variant="subtle" size="sm" class="mb-2" />
        <h2 class="text-2xl sm:text-3xl font-bold text-highlighted">Store Products &amp; Courses</h2>
        <p class="text-sm text-muted mt-1">Explore courses, training kits, and ready-to-ship developer workstations.</p>
      </div>

      <UPageGrid>
        <UPageCard
          v-for="product in products"
          :key="product.id"
          :title="product.name"
          :description="product.description"
          :ui="{ title: 'text-base font-semibold', description: 'text-xs text-muted line-clamp-2' }"
        >
          <template #header>
            <div class="h-40 w-full overflow-hidden rounded-t-lg bg-muted/20 relative">
              <img :src="product.image_path || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=600'" class="w-full h-full object-cover" />
              <UBadge :label="product.type ? product.type.replace('_', ' ') : 'Product'" class="absolute top-2 right-2 uppercase" size="xs" color="primary" />
            </div>
          </template>
          <template #footer>
            <div class="flex items-center justify-between w-full pt-2">
              <span class="font-bold text-lg text-highlighted">{{ formatPrice(product.price, product.currency) }}</span>
              <UButton v-if="isInCart(product.id)" color="success" variant="subtle" size="xs" @click="toggleCart">In Cart ✓</UButton>
              <UButton v-else color="primary" size="xs" @click="addToCart(product)">Add to Cart</UButton>
            </div>
          </template>
        </UPageCard>
      </UPageGrid>
    </UContainer>

    <!-- ── TEMPLATE UPricingPlans ── -->
    <UContainer>
      <UPricingPlans scale>
        <UPricingPlan
          v-for="(plan, index) in page.plans"
          :key="index"
          v-bind="plan"
          :price="isYearly === '1' ? plan.price.year : plan.price.month"
          :billing-cycle="isYearly === '1' ? '/mo retainer' : '/project'"
        />
      </UPricingPlans>
    </UContainer>

    <!-- ── TEMPLATE UPageLogos ── -->
    <UPageSection>
      <UPageLogos>
        <UIcon
          v-for="icon in page.logos.icons"
          :key="icon"
          :name="icon"
          class="w-12 h-12 shrink-0 text-muted"
        />
      </UPageLogos>
    </UPageSection>

    <!-- ── TEMPLATE UAccordion FAQ ── -->
    <UPageSection :title="page.faq.title" :description="page.faq.description">
      <UAccordion
        :items="page.faq.items"
        :unmount-on-hide="false"
        :default-value="['0']"
        type="multiple"
        class="max-w-3xl mx-auto"
        :ui="{
          trigger: 'text-base text-highlighted',
          body: 'text-base text-muted',
        }"
      />
    </UPageSection>
  </div>
</template>
