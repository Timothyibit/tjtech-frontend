<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'

const config = useRuntimeConfig()
const { cartItems, cartTotal } = useCart()
const router = useRouter()
const toast = useToast()

const user = ref<{ name?: string, email?: string } | null>(null)

// 1. Kick them out if the cart is empty
onMounted(() => {
  if (cartItems.value.length === 0) {
    toast.add({ title: 'Cart Empty', description: 'Add some products to your cart first.', color: 'yellow' })
    router.push('/products')
  }
})

const formatPrice = (price: number) => {
  const currency = cartItems.value.length > 0 ? cartItems.value[0].currency : 'USD'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  }).format(price)
}

// 2. Add the Gateway to the Validation Schema
const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  gateway: z.enum(['paystack', 'flutterwave'], { required_error: 'Please select a payment method' })
})

type Schema = z.output<typeof schema>

const state = reactive({
  name: user.value?.name || '',
  email: user.value?.email || '',
  phone: '',
  gateway: 'paystack' // Default selection
})

// Payment Gateway Options for the UI
const paymentOptions = [
  { value: 'paystack', label: 'Paystack', description: 'Secure payments via Card, Bank Transfer, or USSD.' },
  { value: 'flutterwave', label: 'Flutterwave', description: 'Global payments via Card, Mobile Money, and local networks.' }
]

const isProcessing = ref(false)

// 3. Handle the Live API Request
async function onSubmit(event: FormSubmitEvent<Schema>) {
  isProcessing.value = true
  
  try {
    // Structure the payload exactly as the Laravel OrderController expects
    const payload = {
      customer: {
        name: event.data.name,
        email: event.data.email,
        phone: event.data.phone
      },
      items: cartItems.value.map(item => ({
        id: item.id,
        quantity: item.quantity
      })),
      gateway: event.data.gateway
    }

    // Call your new Laravel endpoint
    const response: any = await $fetch(`${config.public.apiBaseUrl}/v1/checkout`, {
      method: 'POST',
      body: payload
    })

    if (response.status === 'success' && response.payment_url) {
      toast.add({ title: 'Redirecting...', description: 'Taking you to the secure payment portal.' })
      // Redirect the browser to Paystack/Flutterwave
      window.location.href = response.payment_url
    } else {
      throw new Error('Payment URL not provided by the gateway.')
    }

  } catch (error: any) {
    console.error('Checkout error:', error)
    toast.add({ 
      title: 'Checkout Failed', 
      description: error.response?._data?.message || 'Unable to initialize payment. Please try again.', 
      color: 'red' 
    })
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
      
      <!-- Left Column: Billing & Payment Selection -->
      <div class="lg:col-span-7">
        <UForm id="checkout-form" :schema="schema" :state="state" @submit="onSubmit" class="space-y-8">
          
          <UCard :ui="{ ring: '', shadow: 'shadow-sm' }">
            <template #header>
              <h2 class="text-lg font-semibold">Billing Information</h2>
            </template>

            <div class="space-y-6">
              <UFormField label="Full Name" name="name" required>
                <UInput v-model="state.name" placeholder="John Doe" icon="i-heroicons-user" class="w-full" />
              </UFormField>

              <UFormField label="Email Address" name="email" required description="Your receipt and digital products will be sent here.">
                <UInput v-model="state.email" type="email" placeholder="john@example.com" icon="i-heroicons-envelope" class="w-full" />
              </UFormField>

              <UFormField label="Phone Number (Optional)" name="phone">
                <UInput v-model="state.phone" type="tel" placeholder="+1234567890" icon="i-heroicons-phone" class="w-full" />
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
                :options="paymentOptions"
                :ui="{ wrapper: 'space-y-4' }"
              />
            </UFormField>
          </UCard>

        </UForm>
      </div>

      <!-- Right Column: Order Summary -->
      <div class="lg:col-span-5">
        <UCard :ui="{ ring: '', shadow: 'shadow-sm' }" class="sticky top-24">
          <template #header>
            <h2 class="text-lg font-semibold">Order Summary</h2>
          </template>

          <div class="space-y-4">
            <div v-for="item in cartItems" :key="item.id" class="flex items-center justify-between">
              <div>
                <span class="text-gray-900 dark:text-white font-medium">{{ item.name }}</span>
                <div class="text-sm text-gray-500">Qty: {{ item.quantity }}</div>
              </div>
              <span class="text-gray-900 dark:text-white">{{ formatPrice(item.price * item.quantity) }}</span>
            </div>
          </div>

          <UDivider class="my-6" />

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
            
            <p class="text-xs text-center text-gray-500 mt-4 flex items-center justify-center gap-1">
              <UIcon name="i-heroicons-lock-closed" class="w-4 h-4" />
              Payments are 100% secure and encrypted.
            </p>
          </template>
        </UCard>
      </div>

    </div>
  </UContainer>
</template>