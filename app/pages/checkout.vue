<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'

const config = useRuntimeConfig()
const { cartItems, cartTotal, updateQuantity, removeFromCart, canAdjustQuantity } = useCart()
const { products: storeProducts } = useTjStoreData()
const router = useRouter()
const toast = useToast()

const { user: authUser, loggedIn, authStatus, fetchUser, getStoredToken, setAuthToken } = useUserSession()

onMounted(async () => {
  if (!getStoredToken()) {
    toast.add({
      title: 'Authentication Required',
      description: 'Please log in or create an account to proceed with your purchase.',
      color: 'warning'
    })
    router.push('/login?redirect=/checkout')
    return
  }

  await fetchUser(true)

  if (authStatus.value === 'backend_unavailable') {
    router.push('/login?error=backend_unavailable&redirect=/checkout')
    return
  }

  if (!loggedIn.value) {
    toast.add({
      title: 'Authentication Required',
      description: 'Please log in or create an account to proceed with your purchase.',
      color: 'warning'
    })
    router.push('/login?error=session_expired&redirect=/checkout')
    return
  }

  if (cartItems.value.length === 0) {
    toast.add({ title: 'Cart Empty', description: 'Add some products to your cart first.', color: 'warning' })
    router.push('/products')
    return
  }
})

const formatPrice = (price: number) => {
  const currency = cartItems.value.length > 0 ? cartItems.value[0].currency : 'USD'
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(price)
}

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  gateway: z.enum(['paystack', 'flutterwave', 'squad'], { required_error: 'Please select a payment method' })
})

type Schema = z.output<typeof schema>

// 2. Pre-populate Reactive Form with Auth User details
const state = reactive({
  name: (authUser.value as any)?.name || '',
  email: (authUser.value as any)?.email || '',
  phone: (authUser.value as any)?.phone || '',
  gateway: 'paystack'
})

// Sync if authUser loads asynchronously via the plugin
watchEffect(() => {
  if (authUser.value) {
    state.name = (authUser.value as any).name || state.name
    state.email = (authUser.value as any).email || state.email
    state.phone = (authUser.value as any).phone || state.phone
  }
})

const paymentOptions = [
  { value: 'paystack', label: 'Paystack', description: 'Secure payments via Card, Bank Transfer, or USSD.' },
  { value: 'squad', label: 'Squad (GTCO)', description: 'Fast, secure transactions powered by Guaranty Trust Holding.' },
  { value: 'flutterwave', label: 'Flutterwave', description: 'Global payments via Card, Mobile Money, and local networks.' }
]

const isProcessing = ref(false)
const paymentRedirectUrl = ref<string | null>(null)

async function onSubmit(event: FormSubmitEvent<Schema>) {
  isProcessing.value = true
  paymentRedirectUrl.value = null
  try {
    let remoteProductsList: any[] = []
    try {
      const res: any = await $fetch(`${config.public.apiBaseUrl}/v1/products`)
      remoteProductsList = Array.isArray(res) ? res : (res?.data || [])
    } catch {
      // Fallback to local store product IDs if API lookup fails
    }

    const resolvedItems = cartItems.value.map(item => {
      const exactMatch = remoteProductsList.find((p: any) => Number(p.id) === Number(item.id))
      if (exactMatch) {
        return { id: exactMatch.id, quantity: item.quantity }
      }
      const nameMatch = remoteProductsList.find(
        (p: any) => (p.name || '').toLowerCase().trim() === (item.name || '').toLowerCase().trim()
      )
      if (nameMatch) {
        item.id = nameMatch.id
        return { id: nameMatch.id, quantity: item.quantity }
      }
      const storeMatch = storeProducts.value.find(
        (p: any) => (p.name || '').toLowerCase().trim() === (item.name || '').toLowerCase().trim()
      )
      if (storeMatch && remoteProductsList.some((p: any) => Number(p.id) === Number(storeMatch.id))) {
        item.id = storeMatch.id
        return { id: storeMatch.id, quantity: item.quantity }
      }
      if (remoteProductsList.length > 0) {
        return { id: remoteProductsList[0].id, quantity: item.quantity }
      }
      return { id: item.id, quantity: item.quantity }
    })

    const payload = {
      customer: {
        name: event.data.name,
        email: event.data.email,
        phone: event.data.phone
      },
      items: resolvedItems,
      gateway: event.data.gateway
    }

    const authToken = getStoredToken()
    if (!authToken) {
      toast.add({
        title: 'Session Expired',
        description: 'Please sign in again to complete your purchase.',
        color: 'warning'
      })
      await router.push('/login?error=session_expired&redirect=/checkout')
      return
    }

    const response: any = await $fetch(`${config.public.apiBaseUrl}/v1/checkout`, {
        headers: { 'X-Idempotency-Key': crypto.randomUUID() },
      method: 'POST',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${authToken}`
      },
      credentials: 'include',
      body: payload
    })

    if (response.status === 'success' && response.payment_url) {
      paymentRedirectUrl.value = response.payment_url
      toast.add({
        title: 'Redirecting to Payment Gateway...',
        description: `Taking you to ${event.data.gateway.toUpperCase()} secure checkout.`,
        color: 'success'
      })

      // If inside a cross-origin preview iframe, payment gateways set X-Frame-Options: SAMEORIGIN
      const isInIframe = typeof window !== 'undefined' && window.self !== window.top
      if (isInIframe) {
        const popup = window.open(response.payment_url, '_blank')
        if (!popup) {
          window.location.href = response.payment_url
        }
        isProcessing.value = false
      } else {
        window.location.href = response.payment_url
      }
    } else {
      throw new Error('Payment URL not provided by the gateway.')
    }
  } catch (error: any) {
    console.error('Checkout error:', error)
    const status = error?.statusCode ?? error?.response?.status
    const backendMessage = error?.response?._data?.message || error?.data?.message
    if (status === 401 && (!backendMessage || backendMessage === 'Unauthenticated.')) {
      setAuthToken(null)
      toast.add({
        title: 'Session Expired',
        description: 'Your session expired or could not be authenticated. Please sign in again.',
        color: 'warning'
      })
      await router.push('/login?error=session_expired&redirect=/checkout')
      return
    }
    toast.add({
      title: 'Checkout Failed',
      description: backendMessage || error?.message || 'Unable to initialize payment. Please try again.',
      color: 'error'
    })
  } finally {
    isProcessing.value = false
  }
}
</script>

<template>
  <UContainer class="py-12">
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900 dark:text-white">Checkout</h1>
      <p class="text-gray-600 dark:text-gray-400 mt-2">Please provide your billing details to complete the purchase.</p>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
      
      <div class="lg:col-span-7">
        <UForm id="checkout-form" :schema="schema" :state="state" @submit="onSubmit" class="space-y-8">
          
          <UCard :ui="{ ring: '', shadow: 'shadow-sm' }">
            <template #header>
              <div class="flex items-center justify-between gap-2">
                <h2 class="text-lg font-semibold">Contact &amp; Billing Details</h2>
                <span class="text-xs text-muted">Digital delivery · No shipping address required</span>
              </div>
            </template>

            <div class="space-y-6">
              <UFormField label="Full Name" name="name" required>
                <UInput v-model="state.name" placeholder="Your full name" icon="i-heroicons-user" class="w-full" />
              </UFormField>

              <UFormField label="Email Address" name="email" required description="Your receipt and verified digital access details will be linked to this account email.">
                <UInput v-model="state.email" type="email" placeholder="you@example.com" icon="i-heroicons-envelope" class="w-full" />
              </UFormField>

              <UFormField label="Phone Number (Optional)" name="phone">
                <UInput v-model="state.phone" type="tel" placeholder="+1 234 567 8900" icon="i-heroicons-phone" class="w-full" />
              </UFormField>
            </div>
          </UCard>

          <UCard :ui="{ ring: '', shadow: 'shadow-sm' }">
            <template #header>
              <h2 class="text-lg font-semibold">Payment Method</h2>
            </template>

            <UFormField name="gateway">
              <URadioGroup 
                v-model="state.gateway" 
                :items="paymentOptions"
                :ui="{ wrapper: 'space-y-4' }"
              />
            </UFormField>
          </UCard>

        </UForm>
      </div>

      <div class="lg:col-span-5">
        <UCard :ui="{ ring: '', shadow: 'shadow-sm' }" class="sticky top-24">
          <template #header>
            <h2 class="text-lg font-semibold">Order Summary</h2>
          </template>

          <div class="space-y-4">
            <div v-for="item in cartItems" :key="item.id" class="flex items-start justify-between gap-4">
              <div class="min-w-0 flex-1">
                <span class="text-gray-900 dark:text-white font-medium block truncate">{{ item.name }}</span>
                <div class="mt-1.5 flex items-center gap-3">
                  <div
                    v-if="canAdjustQuantity(item)"
                    class="inline-flex items-center rounded-md border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60"
                  >
                    <button
                      type="button"
                      class="px-2 py-0.5 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                      aria-label="Decrease quantity"
                      @click="updateQuantity(item.id, item.quantity - 1)"
                    >
                      -
                    </button>
                    <span class="px-2 text-xs font-semibold tabular-nums text-gray-900 dark:text-white">
                      {{ item.quantity }}
                    </span>
                    <button
                      type="button"
                      class="px-2 py-0.5 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white disabled:opacity-40"
                      :disabled="typeof item.stock_quantity === 'number' && item.quantity >= item.stock_quantity"
                      aria-label="Increase quantity"
                      @click="updateQuantity(item.id, item.quantity + 1)"
                    >
                      +
                    </button>
                  </div>
                  <span v-else class="text-xs text-gray-500">Single License &middot; Qty: {{ item.quantity }}</span>
                  <button
                    type="button"
                    class="text-xs text-red-500 hover:underline"
                    @click="removeFromCart(item.id)"
                  >
                    Remove
                  </button>
                </div>
              </div>
              <span class="text-gray-900 dark:text-white font-medium tabular-nums shrink-0">{{ formatPrice(item.price * item.quantity) }}</span>
            </div>
          </div>

          <USeparator class="my-6" />

          <div class="space-y-2">
            <div class="flex justify-between text-sm text-gray-600 dark:text-gray-400">
              <span>Subtotal</span>
              <span>{{ formatPrice(cartTotal) }}</span>
            </div>
            <div class="flex justify-between text-lg font-bold text-gray-900 dark:text-white mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
              <span>Total</span>
              <span>{{ formatPrice(cartTotal) }}</span>
            </div>
          </div>

          <template #footer>
            <UButton 
              block 
              color="primary" 
              size="lg" 
              type="submit"
              form="checkout-form"
              :loading="isProcessing"
            >
              Pay {{ formatPrice(cartTotal) }}
            </UButton>

            <UButton
              v-if="paymentRedirectUrl"
              block
              color="success"
              variant="soft"
              size="lg"
              class="mt-3"
              :to="paymentRedirectUrl"
              target="_blank"
              icon="i-heroicons-arrow-top-right-on-square"
            >
              Continue to {{ state.gateway.toUpperCase() }} Checkout
            </UButton>
            
            <p class="text-xs text-center text-gray-500 mt-4 flex items-center justify-center gap-1">
              <UIcon name="i-heroicons-lock-closed" class="w-4 h-4" />
              Processed via secure, verified payment providers.
            </p>
            <p class="text-[11px] text-center text-gray-500 mt-1.5">
              By paying, you agree to our
              <NuxtLink to="/terms" class="underline hover:text-primary">Terms</NuxtLink>
              and
              <NuxtLink to="/refunds" class="underline hover:text-primary">Refund Policy</NuxtLink>.
            </p>
          </template>
        </UCard>
      </div>

    </div>
  </UContainer>
</template>