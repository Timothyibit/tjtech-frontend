import { useState } from '#app'
import { computed } from 'vue'

export interface CartItem {
  id: number
  slug?: string
  name: string
  price: number
  currency: string
  type: string
  quantity: number
  image_path?: string | null
  allow_quantity?: boolean | null
  effective_allow_quantity?: boolean
  stock_quantity?: number | null
}

export interface CartNotice {
  productId: number
  name: string
  quantity: number
  unitPrice: number
  lineTotal: number
  currency: string
  isIncrement: boolean
  blockedQuantity: boolean
  canAdjustQuantity: boolean
  open: boolean
}

const CART_STORAGE_KEY = 'tj_cart_items_v1'

export const isQuantityAllowedForProduct = (product: any): boolean => {
  if (!product) return false
  if (typeof product.effective_allow_quantity === 'boolean') {
    return product.effective_allow_quantity
  }
  if (product.allow_quantity !== null && product.allow_quantity !== undefined) {
    return Boolean(product.allow_quantity)
  }
  return product.type === 'hardware'
}

export const useCart = () => {
  const cartItems = useState<CartItem[]>('cart', () => [])
  const cartHydrated = useState<boolean>('cart_hydrated', () => false)
  const isCartOpen = useState<boolean>('isCartOpen', () => false)
  const cartNotice = useState<CartNotice | null>('cart_added_notice', () => null)
  const toast = useToast()

  const persistCart = () => {
    if (!import.meta.client) return
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems.value))
    } catch {
      // Ignore storage quota errors
    }
  }

  if (import.meta.client && !cartHydrated.value) {
    cartHydrated.value = true
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && cartItems.value.length === 0) {
          cartItems.value = parsed.map((item: any) => ({
            ...item,
            price: Number(item.price || 0),
            quantity: Math.max(1, Number(item.quantity || 1))
          }))
        }
      }
    } catch {
      // Ignore corrupted local cart data
    }
  }

  const toggleCart = () => {
    isCartOpen.value = !isCartOpen.value
  }

  const openCart = () => {
    isCartOpen.value = true
  }

  const dismissCartNotice = () => {
    if (cartNotice.value) {
      cartNotice.value = { ...cartNotice.value, open: false }
    }
  }

  const canAdjustQuantity = (product: any) => isQuantityAllowedForProduct(product)

  const getItemQuantity = (productId: number) => {
    const found = cartItems.value.find(item => Number(item.id) === Number(productId))
    return found ? found.quantity : 0
  }

  const formatItemCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'NGN'
    }).format(amount)
  }

  const addToCart = (
    product: any,
    requestedQty: number = 1,
    options?: { openDrawer?: boolean; showNotice?: boolean }
  ) => {
    if (!product || !product.id) {
      return { added: false, incremented: false, blockedQuantity: false, newQuantity: 0 }
    }

    const allowQty = isQuantityAllowedForProduct(product)
    const qtyToAdd = allowQty ? Math.max(1, Math.floor(Number(requestedQty || 1))) : 1
    const maxStock = typeof product.stock_quantity === 'number' && product.stock_quantity >= 0
      ? product.stock_quantity
      : null

    if (maxStock === 0) {
      toast.add({
        title: 'Out of Stock',
        description: `${product.name} is currently out of stock.`,
        color: 'warning'
      })
      return { added: false, incremented: false, blockedQuantity: true, newQuantity: 0 }
    }

    const existingItem = cartItems.value.find(item => Number(item.id) === Number(product.id))

    if (existingItem) {
      // Keep product capability flags up to date
      existingItem.allow_quantity = product.allow_quantity ?? existingItem.allow_quantity
      existingItem.effective_allow_quantity = allowQty
      existingItem.stock_quantity = maxStock
      existingItem.slug = product.slug || existingItem.slug

      if (!allowQty) {
        cartNotice.value = {
          productId: product.id,
          name: product.name,
          quantity: existingItem.quantity,
          unitPrice: existingItem.price,
          lineTotal: existingItem.price * existingItem.quantity,
          currency: existingItem.currency || 'NGN',
          isIncrement: false,
          blockedQuantity: true,
          canAdjustQuantity: false,
          open: options?.showNotice !== false
        }
        toast.add({
          title: 'Single-Unit Item Already in Cart',
          description: `${product.name} allows 1 unit per order. Open cart to review or checkout.`,
          color: 'info'
        })
        if (options?.openDrawer) {
          isCartOpen.value = true
        }
        return { added: false, incremented: false, blockedQuantity: true, newQuantity: existingItem.quantity }
      }

      const nextQty = maxStock !== null
        ? Math.min(maxStock, existingItem.quantity + qtyToAdd)
        : existingItem.quantity + qtyToAdd

      const hitCap = maxStock !== null && nextQty === existingItem.quantity
      existingItem.quantity = nextQty
      persistCart()

      cartNotice.value = {
        productId: product.id,
        name: product.name,
        quantity: existingItem.quantity,
        unitPrice: existingItem.price,
        lineTotal: existingItem.price * existingItem.quantity,
        currency: existingItem.currency || 'NGN',
        isIncrement: true,
        blockedQuantity: hitCap,
        canAdjustQuantity: true,
        open: options?.showNotice !== false
      }

      toast.add({
        title: hitCap ? 'Maximum Stock Reached' : 'Cart Quantity Increased',
        description: hitCap
          ? `Only ${maxStock} unit(s) available for ${product.name}.`
          : `${product.name} quantity updated to ${existingItem.quantity} (${formatItemCurrency(existingItem.price * existingItem.quantity, existingItem.currency)}).`,
        color: hitCap ? 'warning' : 'success'
      })

      if (options?.openDrawer) {
        isCartOpen.value = true
      }

      return { added: false, incremented: !hitCap, blockedQuantity: hitCap, newQuantity: existingItem.quantity }
    }

    const initialQty = maxStock !== null ? Math.min(maxStock, qtyToAdd) : qtyToAdd
    const unitPrice = Number(product.price || 0)

    cartItems.value.push({
      id: product.id,
      slug: product.slug,
      name: product.name,
      price: unitPrice,
      currency: product.currency || 'NGN',
      type: product.type || 'digital',
      quantity: initialQty,
      image_path: product.image_path || null,
      allow_quantity: product.allow_quantity ?? null,
      effective_allow_quantity: allowQty,
      stock_quantity: maxStock
    })
    persistCart()

    cartNotice.value = {
      productId: product.id,
      name: product.name,
      quantity: initialQty,
      unitPrice,
      lineTotal: unitPrice * initialQty,
      currency: product.currency || 'NGN',
      isIncrement: false,
      blockedQuantity: false,
      canAdjustQuantity: allowQty,
      open: options?.showNotice !== false
    }

    toast.add({
      title: 'Added to Cart',
      description: `${initialQty > 1 ? `${initialQty}x ` : ''}${product.name} added (${formatItemCurrency(unitPrice * initialQty, product.currency || 'NGN')}).`,
      color: 'success'
    })

    if (options?.openDrawer) {
      isCartOpen.value = true
    }

    return { added: true, incremented: false, blockedQuantity: false, newQuantity: initialQty }
  }

  const updateQuantity = (productId: number, newQuantity: number) => {
    const item = cartItems.value.find(i => Number(i.id) === Number(productId))
    if (!item) return

    if (newQuantity <= 0) {
      removeFromCart(productId)
      return
    }

    if (!canAdjustQuantity(item)) {
      item.quantity = 1
      persistCart()
      return
    }

    const maxStock = typeof item.stock_quantity === 'number' && item.stock_quantity >= 0
      ? item.stock_quantity
      : null

    item.quantity = maxStock !== null
      ? Math.min(maxStock, Math.max(1, Math.floor(newQuantity)))
      : Math.max(1, Math.floor(newQuantity))

    persistCart()
  }

  const removeFromCart = (productId: number) => {
    cartItems.value = cartItems.value.filter(item => Number(item.id) !== Number(productId))
    if (cartNotice.value && Number(cartNotice.value.productId) === Number(productId)) {
      cartNotice.value = null
    }
    persistCart()
  }

  const clearCart = () => {
    cartItems.value = []
    cartNotice.value = null
    persistCart()
  }

  const cartTotal = computed(() => {
    return cartItems.value.reduce((total, item) => total + (Number(item.price) * Number(item.quantity)), 0)
  })

  const cartCount = computed(() => {
    return cartItems.value.reduce((count, item) => count + Number(item.quantity), 0)
  })

  const isInCart = (productId: number) => {
    return cartItems.value.some(item => Number(item.id) === Number(productId))
  }

  return {
    cartItems,
    isCartOpen,
    cartNotice,
    toggleCart,
    openCart,
    dismissCartNotice,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartTotal,
    cartCount,
    isInCart,
    getItemQuantity,
    canAdjustQuantity
  }
}