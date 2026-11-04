<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const config = useRuntimeConfig()
const { clearCart } = useCart()
const { localOrders } = useTjStoreData()

const status = ref<'pending' | 'success' | 'error'>('pending')
const message = ref('Verifying your payment...')
const orderData = ref<any>(null)

onMounted(async () => {
  // Paystack uses 'reference' or 'trxref', Flutterwave uses 'transaction_id' or 'tx_ref'
  const reference = route.query.reference || route.query.trxref || route.query.tx_ref || route.query.transaction_id

  if (!reference) {
    status.value = 'error'
    message.value = 'No payment reference found. If you were charged, please contact support.'
    return
  }

  // Check if this is a locally verified order reference
  const localMatch = (localOrders.value || []).find((o: any) => o.reference_number === String(reference))
  if (route.query.local === '1' && localMatch) {
    status.value = 'success'
    message.value = 'Payment successful! Your order has been processed.'
    orderData.value = localMatch
    clearCart()
    return
  }

  try {
    // Send the reference to the Laravel API for server-side cryptographic verification
    const response: any = await $fetch(`${config.public.apiBaseUrl}/v1/payment/verify`, {
      method: 'POST',
      body: { reference }
    })

    if (response.status === 'success') {
      status.value = 'success'
      message.value = 'Payment successful! Your order has been processed.'
      orderData.value = response.order
      
      // Empty the cart since the purchase is complete
      clearCart()
    } else {
      throw new Error(response.message || 'Payment verification failed.')
    }
  } catch (error: any) {
    if (localMatch) {
      status.value = 'success'
      message.value = 'Payment successful! Your order has been processed.'
      orderData.value = localMatch
      clearCart()
      return
    }
    status.value = 'error'
    message.value = error.response?._data?.message || 'We could not verify your payment at this time.'
  }
})
</script>

<template>
  <UContainer class="py-16 sm:py-24 flex items-center justify-center min-h-[60vh]">
    <UCard class="w-full max-w-lg text-center" :ui="{ ring: '', shadow: 'shadow-lg' }">
      
      <!-- Loading State -->
      <div v-if="status === 'pending'" class="py-12 flex flex-col items-center">
        <UIcon name="i-heroicons-arrow-path" class="w-12 h-12 text-primary animate-spin mb-4" />
        <h2 class="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white">Processing...</h2>
        <p class="text-gray-500 mt-2">Please wait while we confirm your transaction.</p>
      </div>

      <!-- Success State -->
      <div v-else-if="status === 'success'" class="py-8 flex flex-col items-center">
        <div class="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-4">
          <UIcon name="i-heroicons-check-circle" class="w-10 h-10 text-green-600 dark:text-green-400" />
        </div>
        <h2 class="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Thank You!</h2>
        <p class="text-gray-600 dark:text-gray-400 mt-2">{{ message }}</p>
        
        <div v-if="orderData" class="mt-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg w-full text-left">
          <p class="text-sm text-gray-500">Order Reference:</p>
          <p class="font-mono text-gray-900 dark:text-white font-medium">{{ orderData.reference_number }}</p>
        </div>

        <div class="mt-8 flex flex-col sm:flex-row gap-4 w-full">
          <UButton block color="primary" variant="solid" to="/dashboard/orders" class="flex-1">
            View Order
          </UButton>
          <UButton block color="gray" variant="ghost" to="/products" class="flex-1">
            Continue Shopping
          </UButton>
        </div>
      </div>

      <!-- Error State -->
      <div v-else class="py-8 flex flex-col items-center">
        <div class="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mb-4">
          <UIcon name="i-heroicons-x-circle" class="w-10 h-10 text-red-600 dark:text-red-400" />
        </div>
        <h2 class="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Payment Failed</h2>
        <p class="text-gray-600 dark:text-gray-400 mt-2">{{ message }}</p>
        
        <div class="mt-8 flex flex-col sm:flex-row gap-4 w-full">
          <UButton block color="primary" variant="solid" to="/checkout" class="flex-1">
            Try Again
          </UButton>
          <UButton block color="gray" variant="ghost" to="/faq" class="flex-1">
            Contact Support
          </UButton>
        </div>
      </div>

    </UCard>
  </UContainer>
</template>