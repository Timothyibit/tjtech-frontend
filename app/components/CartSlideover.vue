<script setup lang="ts">
import { resolveAvatarUrl } from '../utils/resolveAvatarUrl'

const { cartItems, isCartOpen, removeFromCart, cartTotal } = useCart()
const config = useRuntimeConfig()

const formatPrice = (price: number | string) => {
  const currency = cartItems.value.length > 0 ? cartItems.value[0].currency : 'NGN'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  }).format(Number(price))
}

const getImageUrl = (path: string | null | undefined) => {
  return resolveAvatarUrl(path, config.public.apiBaseUrl)
    || 'https://images.unsplash.com/photo-1628202926206-c63a34b1618f?auto=format&fit=crop&q=80&w=200'
}
</script>

<template>
  <USlideover v-model:open="isCartOpen" :ui="{ content: 'max-w-md w-full' }">
    <template #content>
      <div class="flex h-full flex-col bg-white dark:bg-gray-900 shadow-2xl w-full">
        
        <!-- Header -->
        <div class="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-800">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white">Shopping Cart</h3>
          <UButton color="gray" variant="ghost" icon="i-heroicons-x-mark-20-solid" @click="isCartOpen = false" />
        </div>

        <!-- Body / Items -->
        <div class="flex-1 overflow-y-auto px-6 py-6">
          <div v-if="cartItems.length === 0" class="flex flex-col items-center justify-center h-full text-center space-y-4">
            <div class="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center text-gray-400">
              <UIcon name="i-heroicons-shopping-bag" class="w-8 h-8" />
            </div>
            <div>
              <h3 class="text-base font-medium text-gray-900 dark:text-white">Your cart is empty</h3>
              <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Add some items to get started.</p>
            </div>
            <UButton color="black" class="mt-2" @click="isCartOpen = false">Continue Shopping</UButton>
          </div>

          <ul v-else role="list" class="divide-y divide-gray-200 dark:divide-gray-800">
            <li v-for="product in cartItems" :key="product.id" class="flex py-4 gap-4">
              <div class="w-20 h-20 shrink-0 overflow-hidden rounded-md border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800 flex items-center justify-center">
                <img :src="getImageUrl(product.image_path)" :alt="product.name" class="w-full h-full object-contain p-1" />
              </div>
              <div class="flex flex-1 flex-col justify-between">
                <div>
                  <div class="flex justify-between text-sm font-medium text-gray-900 dark:text-white">
                    <h4 class="line-clamp-1 pr-2">{{ product.name }}</h4>
                    <span class="ml-2 font-semibold whitespace-nowrap">{{ formatPrice(product.price) }}</span>
                  </div>
                  <p class="text-xs text-gray-500 dark:text-gray-400 capitalize mt-0.5">{{ product.type.replace('_', ' ') }}</p>
                </div>
                <div class="flex items-center justify-between text-sm mt-2">
                  <span class="text-gray-500 dark:text-gray-400">Qty: {{ product.quantity }}</span>
                  <UButton size="xs" color="red" variant="ghost" icon="i-heroicons-trash" @click="removeFromCart(product.id)">Remove</UButton>
                </div>
              </div>
            </li>
          </ul>
        </div>

        <!-- Footer -->
        <div v-if="cartItems.length > 0" class="border-t border-gray-200 dark:border-gray-800 px-6 py-6 bg-gray-50 dark:bg-gray-800/50">
          <div class="flex justify-between text-base font-semibold text-gray-900 dark:text-white mb-1">
            <span>Subtotal</span>
            <span>{{ formatPrice(cartTotal) }}</span>
          </div>
          <p class="text-xs text-gray-500 dark:text-gray-400 mb-6">Taxes and shipping calculated at checkout.</p>
          <UButton 
            to="/checkout" 
            block 
            size="xl" 
            color="primary" 
            class="justify-center font-bold text-base"
            @click="isCartOpen = false"
          >
            Proceed to Checkout
          </UButton>
        </div>

      </div>
    </template>
  </USlideover>
</template>