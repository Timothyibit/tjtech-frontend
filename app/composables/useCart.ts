import { useState } from '#app'
import { computed } from 'vue'

export interface CartItem {
  id: number
  name: string
  price: number
  currency: string
  type: string
  quantity: number
  image_path?: string // Add this line
}

export const useCart = () => {
  // Use Nuxt's useState to persist the cart across page navigations
  const cartItems = useState<CartItem[]>('cart', () => [])
  
  // Slide-over UI state
  const isCartOpen = useState<boolean>('isCartOpen', () => false)
  
  // ✅ FIX: Initialize useToast at the top level of the composable
  const toast = useToast()
  
  const toggleCart = () => {
    isCartOpen.value = !isCartOpen.value
  }

  const addToCart = (product: any) => {
    const existingItem = cartItems.value.find(item => item.id === product.id)
    
    if (existingItem) {
      existingItem.quantity++
    } else {
      cartItems.value.push({
        id: product.id,
        name: product.name,
        price: Number(product.price),
        currency: product.currency,
        type: product.type,
        quantity: 1,
        image_path: product.image_path // Add this line
      })
    }
    
    // ✅ FIX: Fire the toast using the top-level instance
    toast.add({ title: 'Added to Cart', description: `${product.name} is in your cart.`, color: 'green' })
  }

  const removeFromCart = (productId: number) => {
    cartItems.value = cartItems.value.filter(item => item.id !== productId)
  }

  const clearCart = () => {
    cartItems.value = []
  }

  const cartTotal = computed(() => {
    return cartItems.value.reduce((total, item) => total + (item.price * item.quantity), 0)
  })

  const cartCount = computed(() => {
    return cartItems.value.reduce((count, item) => count + item.quantity, 0)
  })

  const isInCart = (productId: number) => {
    return cartItems.value.some(item => item.id === productId)
  }

  return {
    cartItems,
    isCartOpen, 
    toggleCart, 
    addToCart,
    removeFromCart,
    clearCart,
    cartTotal,
    cartCount,
    isInCart    
  }
}