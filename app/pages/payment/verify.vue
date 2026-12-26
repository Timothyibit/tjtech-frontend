<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

type PaymentViewState
  = | 'processing'
    | 'pending_confirmation'
    | 'confirmed'
    | 'failed'
    | 'debited_pending'
    | 'invoice_preparing'
    | 'refund_processing'

const route = useRoute()
const config = useRuntimeConfig()
const { getStoredToken } = useUserSession()
const { clearCart } = useCart()

const STATE_COPY: Record<PaymentViewState, { title: string, message: string }> = {
  processing: {
    title: 'Processing...',
    message: 'We\'re confirming your payment. Please wait.'
  },
  pending_confirmation: {
    title: 'Pending Confirmation',
    message: 'Your payment is being confirmed. We\'ll update your order when confirmation is received.'
  },
  confirmed: {
    title: 'Thank You!',
    message: 'Payment successful. Thank you for your purchase.'
  },
  failed: {
    title: 'Payment Failed',
    message: 'We couldn\'t complete your payment. Please try again or choose another available method.'
  },
  debited_pending: {
    title: 'Payment Pending Review',
    message: 'If you\'ve been debited, don\'t pay again yet. Check your order status or contact support with your transaction reference.'
  },
  invoice_preparing: {
    title: 'Receipt Preparing',
    message: 'Your receipt is being prepared. Check your order details shortly.'
  },
  refund_processing: {
    title: 'Refund Processing',
    message: 'Your refund request is being reviewed. Check your order for updates.'
  }
}

const status = ref<PaymentViewState>('processing')
const message = ref(STATE_COPY.processing.message)
const orderData = ref<{ reference_number?: string } | null>(null)
const referenceValue = ref('')

const isSuccess = computed(() => status.value === 'confirmed' || status.value === 'invoice_preparing')
const isPending = computed(() =>
  status.value === 'processing'
  || status.value === 'pending_confirmation'
  || status.value === 'debited_pending'
  || status.value === 'refund_processing'
)

function mapBackendState(raw: string | undefined): PaymentViewState {
  const s = (raw || '').toLowerCase()
  if (s === 'success' || s === 'confirmed' || s === 'paid') return 'confirmed'
  if (s === 'pending' || s === 'pending_confirmation') return 'pending_confirmation'
  if (s === 'invoice_preparing') return 'invoice_preparing'
  if (s === 'refund_processing' || s === 'refunding') return 'refund_processing'
  if (s === 'debited_pending') return 'debited_pending'
  return 'failed'
}

onMounted(async () => {
  const reference = String(route.query.reference || route.query.trxref || route.query.tx_ref || route.query.transaction_id || '')
  referenceValue.value = reference

  if (!reference) {
    status.value = 'debited_pending'
    message.value = 'No payment reference found. ' + STATE_COPY.debited_pending.message
    return
  }

  try {
    const response = await $fetch<{
      payment_state?: string
      status?: string
      message?: string
      order?: { reference_number?: string }
    }>(`${config.public.apiBaseUrl}/v1/payment/verify`, {
      headers: getStoredToken() ? { Authorization: `Bearer ${getStoredToken()}` } : {},
      method: 'POST',
      body: { reference }
    })

    const mapped = mapBackendState(response?.payment_state || response?.status)
    status.value = mapped
    message.value = response?.message || STATE_COPY[mapped].message
    if (mapped === 'confirmed' || mapped === 'invoice_preparing') {
      orderData.value = response.order || null
      clearCart()
    }
  } catch (error: unknown) {
    const fetchErr = error as { response?: { _data?: { payment_state?: string, message?: string } } }
    const rawState = fetchErr?.response?._data?.payment_state
    if (rawState) {
      const mapped = mapBackendState(rawState)
      status.value = mapped
      message.value = fetchErr?.response?._data?.message || STATE_COPY[mapped].message
    } else {
      status.value = 'debited_pending'
      message.value = fetchErr?.response?._data?.message || STATE_COPY.debited_pending.message
    }
  }
})
</script>

<template>
  <UContainer class="py-16 sm:py-24 flex items-center justify-center min-h-[60vh]">
    <UCard class="w-full max-w-lg text-center">
      <!-- Processing / Pending States -->
      <div
        v-if="status === 'processing'"
        class="py-12 flex flex-col items-center"
      >
        <UIcon
          name="i-lucide-loader-circle"
          class="w-12 h-12 text-primary animate-spin mb-4"
        />
        <h1 class="text-xl sm:text-2xl font-semibold text-highlighted">
          {{ STATE_COPY.processing.title }}
        </h1>
        <p class="text-muted mt-2 text-sm">
          {{ message }}
        </p>
      </div>

      <!-- Confirmed / Invoice Preparing States -->
      <div
        v-else-if="isSuccess"
        class="py-8 flex flex-col items-center"
      >
        <div class="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
          <UIcon
            name="i-lucide-check-circle-2"
            class="w-9 h-9 text-primary"
          />
        </div>
        <h1 class="text-xl sm:text-2xl font-bold text-highlighted">
          {{ STATE_COPY[status].title }}
        </h1>
        <p class="text-muted mt-2 text-sm">
          {{ message }}
        </p>

        <div
          v-if="orderData?.reference_number || referenceValue"
          class="mt-6 p-4 bg-elevated/40 border border-default rounded-lg w-full text-left"
        >
          <p class="text-xs text-muted">
            Order Reference
          </p>
          <p class="font-mono text-sm text-highlighted font-medium tabular-nums mt-0.5">
            {{ orderData?.reference_number || referenceValue }}
          </p>
        </div>

        <div class="mt-8 flex flex-col sm:flex-row gap-3 w-full">
          <UButton
            block
            color="primary"
            to="/dashboard/orders"
            class="flex-1"
          >
            View Order Details
          </UButton>
          <UButton
            block
            color="neutral"
            variant="outline"
            to="/products"
            class="flex-1"
          >
            Continue Shopping
          </UButton>
        </div>
      </div>

      <!-- Pending / Debited-but-Pending / Refund Processing -->
      <div
        v-else-if="isPending"
        class="py-8 flex flex-col items-center"
      >
        <div class="w-16 h-16 bg-warning/10 rounded-full flex items-center justify-center mb-4">
          <UIcon
            name="i-lucide-clock"
            class="w-9 h-9 text-warning"
          />
        </div>
        <h1 class="text-xl sm:text-2xl font-bold text-highlighted">
          {{ STATE_COPY[status].title }}
        </h1>
        <p class="text-muted mt-2 text-sm">
          {{ message }}
        </p>

        <div
          v-if="referenceValue"
          class="mt-5 p-3 bg-elevated/40 border border-default rounded-lg w-full text-left"
        >
          <p class="text-xs text-muted">
            Transaction Reference
          </p>
          <p class="font-mono text-xs text-highlighted tabular-nums mt-0.5 break-all">
            {{ referenceValue }}
          </p>
        </div>

        <div class="mt-8 flex flex-col sm:flex-row gap-3 w-full">
          <UButton
            block
            color="primary"
            to="/dashboard/orders"
            class="flex-1"
          >
            Check Order Status
          </UButton>
          <UButton
            block
            color="neutral"
            variant="outline"
            to="/chat"
            class="flex-1"
          >
            Contact Support
          </UButton>
        </div>
      </div>

      <!-- Failed State -->
      <div
        v-else
        class="py-8 flex flex-col items-center"
      >
        <div class="w-16 h-16 bg-error/10 rounded-full flex items-center justify-center mb-4">
          <UIcon
            name="i-lucide-x-circle"
            class="w-9 h-9 text-error"
          />
        </div>
        <h1 class="text-xl sm:text-2xl font-bold text-highlighted">
          {{ STATE_COPY.failed.title }}
        </h1>
        <p class="text-muted mt-2 text-sm">
          {{ message }}
        </p>

        <div class="mt-8 flex flex-col sm:flex-row gap-3 w-full">
          <UButton
            block
            color="primary"
            to="/checkout"
            class="flex-1"
          >
            Try Again
          </UButton>
          <UButton
            block
            color="neutral"
            variant="outline"
            to="/chat"
            class="flex-1"
          >
            Contact Support
          </UButton>
        </div>
      </div>
    </UCard>
  </UContainer>
</template>
