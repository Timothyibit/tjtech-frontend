import { useState } from '#app'
import { computed } from 'vue'

const GUEST_WISHLIST_KEY = 'tj_guest_wishlist_v1'

export const useWishlist = () => {
  const config = useRuntimeConfig()
  const toast = useToast()
  const { loggedIn, getStoredToken } = useUserSession()

  const wishlistIds = useState<number[]>('wishlist_ids', () => [])
  const wishlistProducts = useState<any[]>('wishlist_products', () => [])
  const wishlistHydrated = useState<boolean>('wishlist_hydrated', () => false)
  const wishlistLoading = useState<boolean>('wishlist_loading', () => false)

  const persistGuest = (ids: number[]) => {
    if (!import.meta.client) return
    try {
      window.localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(ids))
    } catch {
      // Ignore storage quota issues
    }
  }

  if (import.meta.client && !wishlistHydrated.value) {
    wishlistHydrated.value = true
    try {
      const saved = window.localStorage.getItem(GUEST_WISHLIST_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && wishlistIds.value.length === 0) {
          wishlistIds.value = parsed.map((id: any) => Number(id)).filter((id: number) => Number.isFinite(id))
        }
      }
    } catch {
      // Ignore invalid guest wishlist cache
    }
  }

  const fetchWishlist = async () => {
    const token = getStoredToken()
    if (!loggedIn.value || !token) return wishlistProducts.value

    wishlistLoading.value = true
    try {
      const res: any = await $fetch(`${config.public.apiBaseUrl}/v1/user/wishlist`, {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`
        },
        credentials: 'include'
      })
      if (Array.isArray(res?.product_ids)) {
        wishlistIds.value = res.product_ids.map((id: any) => Number(id))
      }
      if (Array.isArray(res?.products)) {
        wishlistProducts.value = res.products
      }
    } catch {
      // Keep local wishlist state silently if offline
    } finally {
      wishlistLoading.value = false
    }
    return wishlistProducts.value
  }

  const isWishlisted = (productId: number | string) => {
    return wishlistIds.value.includes(Number(productId))
  }

  const toggleWishlist = async (product: any) => {
    if (!product || !product.id) return false
    const productId = Number(product.id)
    const token = getStoredToken()

    if (loggedIn.value && token) {
      try {
        const res: any = await $fetch(`${config.public.apiBaseUrl}/v1/user/wishlist/${productId}`, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`
          },
          credentials: 'include'
        })
        if (Array.isArray(res?.product_ids)) {
          wishlistIds.value = res.product_ids.map((id: any) => Number(id))
        }
        const added = Boolean(res?.in_wishlist)
        if (added && !wishlistProducts.value.some((p: any) => Number(p.id) === productId)) {
          wishlistProducts.value = [product, ...wishlistProducts.value]
        } else if (!added) {
          wishlistProducts.value = wishlistProducts.value.filter((p: any) => Number(p.id) !== productId)
        }
        toast.add({
          title: added ? 'Saved to Favorites' : 'Removed from Favorites',
          description: added
            ? `${product.name} was saved to Favorites in your Customer Dashboard.`
            : `${product.name} was removed from your Saved Favorites.`,
          color: added ? 'success' : 'neutral'
        })
        return added
      } catch (err: any) {
        toast.add({
          title: 'Wishlist Update Failed',
          description: err?.response?._data?.message || 'Could not update saved favorites.',
          color: 'error'
        })
        return isWishlisted(productId)
      }
    }

    // Guest local persistence with sign-in hint
    const exists = wishlistIds.value.includes(productId)
    if (exists) {
      wishlistIds.value = wishlistIds.value.filter(id => id !== productId)
      wishlistProducts.value = wishlistProducts.value.filter((p: any) => Number(p.id) !== productId)
    } else {
      wishlistIds.value = [productId, ...wishlistIds.value]
      if (!wishlistProducts.value.some((p: any) => Number(p.id) === productId)) {
        wishlistProducts.value = [product, ...wishlistProducts.value]
      }
    }
    persistGuest(wishlistIds.value)
    toast.add({
      title: exists ? 'Removed from Favorites' : 'Saved to Favorites',
      description: exists
        ? `${product.name} removed from favorites.`
        : `${product.name} saved locally. Sign in to view it in your Customer Dashboard Favorites.`,
      color: exists ? 'neutral' : 'success'
    })
    return !exists
  }

  const wishlistCount = computed(() => wishlistIds.value.length)

  return {
    wishlistIds,
    wishlistProducts,
    wishlistLoading,
    wishlistCount,
    fetchWishlist,
    isWishlisted,
    toggleWishlist
  }
}
