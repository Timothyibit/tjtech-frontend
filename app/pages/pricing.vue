<script setup lang="ts">
import { ref, computed } from 'vue'

const config = useRuntimeConfig()
const { addToCart, isInCart, toggleCart } = useCart()
const { activeProducts, syncProductsFromApi } = useTjStoreData()
const { site } = useSiteContent()

const pricing = computed(() => site.value.pricing)
const seo = computed(() => site.value.seo.pricing)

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

const title = computed(() => seo.value?.title || pricing.value.title)
const description = computed(() => seo.value?.description || pricing.value.description)

useSeoMeta({
  title,
  ogTitle: title,
  description,
  ogDescription: description
})

defineOgImage('Saas', { title: title.value, description: description.value })

const isYearly = ref('0')
const items = computed(() => pricing.value.tabs)

const formatPrice = (price: number | string, currency: string) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD'
  }).format(Number(price))
}
</script>

<template>
  <div>
    <UPageHero
      :title="pricing.title"
      :description="pricing.description"
    >
      <template #links>
        <div class="flex flex-col items-center gap-3">
          <UTabs
            v-model="isYearly"
            :items="items"
            color="neutral"
            size="xs"
            class="w-64"
            :ui="{
              list: 'ring ring-accented rounded-full',
              indicator: 'rounded-full',
              trigger: 'w-1/2'
            }"
          />
          <p class="text-xs text-muted">
            {{ pricing.subline }}
          </p>
        </div>
      </template>
    </UPageHero>

    <!-- ── TEMPLATE UPricingPlans ── -->
    <UContainer>
      <UPricingPlans scale>
        <UPricingPlan
          v-for="(plan, index) in pricing.plans"
          :key="index"
          :title="plan.title"
          :description="plan.description"
          :features="plan.features"
          :highlight="plan.highlight"
          :scale="plan.scale"
          :button="(plan.button as any)"
          :price="isYearly === '1' ? plan.price.year : plan.price.month"
          :billing-cycle="isYearly === '1' ? plan.billing_cycle : plan.billing_period"
        />
      </UPricingPlans>

      <p
        v-if="pricing.pricingNote"
        class="text-center text-xs text-muted mt-6"
      >
        {{ pricing.pricingNote }}
      </p>
    </UContainer>

    <!-- ── INTEGRATED LIVE STORE PRODUCTS (USING TEMPLATE UPageGrid & UPageCard) ── -->
    <UContainer
      v-if="products && products.length"
      class="mt-20 mb-16"
    >
      <div class="text-center max-w-xl mx-auto mb-8">
        <UBadge
          label="Products & Courses"
          color="primary"
          variant="subtle"
          size="sm"
          class="mb-2"
        />
        <h2 class="text-2xl sm:text-3xl font-bold text-highlighted">
          Store Products &amp; Courses
        </h2>
        <p class="text-sm text-muted mt-1">
          Explore software, practical courses and dependable hardware ready to order.
        </p>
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
              <img
                :src="product.image_path || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=600'"
                :alt="product.name"
                class="w-full h-full object-cover"
              >
              <UBadge
                :label="product.type ? product.type.replace('_', ' ') : 'Product'"
                class="absolute top-2 right-2 uppercase"
                size="xs"
                color="primary"
              />
            </div>
          </template>
          <template #footer>
            <div class="flex items-center justify-between w-full pt-2">
              <span class="font-bold text-lg text-highlighted">{{ formatPrice(product.price, product.currency) }}</span>
              <UButton
                v-if="isInCart(product.id)"
                color="success"
                variant="subtle"
                size="xs"
                @click="toggleCart"
              >
                In Cart ✓
              </UButton>
              <UButton
                v-else
                color="primary"
                size="xs"
                @click="addToCart(product)"
              >
                Add to Cart
              </UButton>
            </div>
          </template>
        </UPageCard>
      </UPageGrid>
    </UContainer>

    <!-- ── FREELANCE & SMALLER PROJECTS ── -->
    <UPageSection
      v-if="pricing.freelance?.items?.length"
      :title="pricing.freelance.title"
      :description="pricing.freelance.description"
    >
      <div class="max-w-2xl mx-auto border border-default rounded-xl overflow-hidden bg-default">
        <div class="divide-y divide-default">
          <div
            v-for="item in pricing.freelance.items"
            :key="item.service"
            class="flex items-center justify-between px-5 py-3.5 text-sm"
          >
            <span class="font-medium text-highlighted">{{ item.service }}</span>
            <span class="font-semibold text-primary tabular-nums">{{ item.startingPrice }}</span>
          </div>
        </div>
      </div>
      <p class="text-center text-xs text-muted mt-4">
        {{ pricing.freelance.note }}
      </p>
    </UPageSection>

    <!-- ── TEMPLATE UPageLogos ── -->
    <UPageSection>
      <UPageLogos :title="pricing.logos.title">
        <UIcon
          v-for="icon in pricing.logos.icons"
          :key="icon"
          :name="icon"
          class="w-12 h-12 shrink-0 text-muted"
        />
      </UPageLogos>
    </UPageSection>

    <!-- ── TEMPLATE UAccordion FAQ ── -->
    <UPageSection
      :title="pricing.faq.title"
      :description="pricing.faq.description"
    >
      <UAccordion
        :items="pricing.faq.items"
        :unmount-on-hide="false"
        :default-value="['0']"
        type="multiple"
        class="max-w-3xl mx-auto"
        :ui="{
          trigger: 'text-base text-highlighted',
          body: 'text-base text-muted'
        }"
      />
    </UPageSection>
  </div>
</template>
