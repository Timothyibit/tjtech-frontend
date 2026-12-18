<script setup lang="ts">
import { resolveAvatarUrl } from '../utils/resolveAvatarUrl'

const {
  cartItems,
  isCartOpen,
  updateQuantity,
  removeFromCart,
  clearCart,
  cartTotal,
  cartCount,
  canAdjustQuantity
} = useCart()
const config = useRuntimeConfig()

const formatPrice = (price: number | string, currency?: string) => {
  const activeCurrency = currency || (cartItems.value.length > 0 ? cartItems.value[0].currency : 'NGN')
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: activeCurrency || 'NGN'
  }).format(Number(price || 0))
}

const getImageUrl = (path: string | null | undefined) => {
  return resolveAvatarUrl(path, config.public.apiBaseUrl) || null
}
</script>

<template>
  <USlideover v-model:open="isCartOpen" :ui="{ content: 'max-w-md w-full' }">
    <template #content>
      <div class="flex h-full flex-col bg-white dark:bg-gray-900 shadow-2xl w-full">
        <!-- Header -->
        <div class="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-800">
          <div class="flex items-center gap-2.5">
            <UIcon name="i-lucide-shopping-bag" class="w-5 h-5 text-primary" />
            <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
              Shopping Cart
            </h3>
            <span
              v-if="cartCount > 0"
              class="text-xs font-semibold tabular-nums text-gray-500 dark:text-gray-400"
            >
              ({{ cartCount }} {{ cartCount === 1 ? 'item' : 'items' }})
            </span>
          </div>
          <div class="flex items-center gap-1">
            <UButton
              v-if="cartItems.length > 0"
              size="xs"
              color="neutral"
              variant="ghost"
              label="Clear"
              @click="clearCart"
            />
            <UButton
              color="neutral"
              variant="ghost"
              icon="i-heroicons-x-mark-20-solid"
              @click="isCartOpen = false"
            />
          </div>
        </div>

        <!-- Body / Items -->
        <div class="flex-1 overflow-y-auto px-6 py-6">
          <div v-if="cartItems.length === 0" class="flex flex-col items-center justify-center h-full text-center space-y-4">
            <div class="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center text-gray-400">
              <UIcon name="i-heroicons-shopping-bag" class="w-8 h-8" />
            </div>
            <div>
              <h3 class="text-base font-medium text-gray-900 dark:text-white">Your cart is empty</h3>
              <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Explore products and solutions to add items to your cart.</p>
            </div>
            <UButton to="/products" color="primary" class="mt-2" @click="isCartOpen = false">
              Browse Products
            </UButton>
          </div>

          <ul v-else role="list" class="divide-y divide-gray-200 dark:divide-gray-800">
            <li v-for="product in cartItems" :key="product.id" class="flex py-4 gap-4">
              <NuxtLink
                :to="`/products/${product.slug || product.id}`"
                class="w-20 h-20 shrink-0 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800 flex items-center justify-center"
                @click="isCartOpen = false"
              >
                <img
                  v-if="getImageUrl(product.image_path)"
                  :src="getImageUrl(product.image_path)!"
                  :alt="product.name"
                  class="w-full h-full object-contain p-1"
                >
                <UIcon
                  v-else
                  :name="product.type === 'hardware' ? 'i-lucide-cpu' : 'i-lucide-layers'"
                  class="w-7 h-7 text-gray-400"
                />
              </NuxtLink>

              <div class="flex flex-1 flex-col justify-between min-w-0">
                <div>
                  <div class="flex justify-between gap-2 text-sm font-medium text-gray-900 dark:text-white">
                    <NuxtLink
                      :to="`/products/${product.slug || product.id}`"
                      class="line-clamp-1 hover:text-primary transition-colors"
                      @click="isCartOpen = false"
                    >
                      {{ product.name }}
                    </NuxtLink>
                    <span class="font-semibold tabular-nums whitespace-nowrap">
                      {{ formatPrice(product.price * product.quantity, product.currency) }}
                    </span>
                  </div>
                  <div class="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    <span class="capitalize">{{ (product.type || 'digital').replace('_', ' ') }}</span>
                    <span v-if="product.quantity > 1" class="tabular-nums">
                      &middot; {{ formatPrice(product.price, product.currency) }} each
                    </span>
                  </div>
                </div>

                <div class="flex items-center justify-between text-sm mt-3">
                  <!-- Quantity stepper for physical / quantity-enabled items -->
                  <div
                    v-if="canAdjustQuantity(product)"
                    class="inline-flex items-center rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60"
                  >
                    <button
                      type="button"
                      class="px-2.5 py-1 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
                      aria-label="Decrease quantity"
                      @click="updateQuantity(product.id, product.quantity - 1)"
                    >
                      <UIcon name="i-lucide-minus" class="w-3.5 h-3.5" />
                    </button>
                    <span class="px-2.5 py-1 text-xs font-semibold tabular-nums text-gray-900 dark:text-white min-w-[28px] text-center">
                      {{ product.quantity }}
                    </span>
                    <button
                      type="button"
                      class="px-2.5 py-1 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors disabled:opacity-40"
                      :disabled="typeof product.stock_quantity === 'number' && product.quantity >= product.stock_quantity"
                      aria-label="Increase quantity"
                      @click="updateQuantity(product.id, product.quantity + 1)"
                    >
                      <UIcon name="i-lucide-plus" class="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <!-- Single-unit indicator for digital/license products -->
                  <span v-else class="text-xs text-gray-500 dark:text-gray-400">
                    Single License &middot; Qty 1
                  </span>

                  <UButton
                    size="xs"
                    color="error"
                    variant="ghost"
                    icon="i-heroicons-trash"
                    @click="removeFromCart(product.id)"
                  >
                    Remove
                  </UButton>
                </div>
              </div>
            </li>
          </ul>
        </div>

        <!-- Footer -->
        <div v-if="cartItems.length > 0" class="border-t border-gray-200 dark:border-gray-800 px-6 py-5 bg-gray-50 dark:bg-gray-800/50 space-y-4">
          <div class="space-y-1.5">
            <div class="flex justify-between text-xs text-gray-500 dark:text-gray-400">
              <span>Items ({{ cartCount }})</span>
              <span class="tabular-nums">{{ formatPrice(cartTotal) }}</span>
            </div>
            <div class="flex justify-between text-base font-bold text-gray-900 dark:text-white">
              <span>Total</span>
              <span class="tabular-nums">{{ formatPrice(cartTotal) }}</span>
            </div>
          </div>

          <UButton
            to="/checkout"
            block
            size="xl"
            color="primary"
            class="justify-center font-bold text-base"
            icon="i-lucide-lock"
            @click="isCartOpen = false"
          >
            Proceed to Checkout &middot; {{ formatPrice(cartTotal) }}
          </UButton>
        </div>
      </div>
    </template>
  </USlideover>
</template>