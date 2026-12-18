import { useState } from '#app'

const RECENT_KEY = 'tj_recently_viewed_v1'
const MAX_RECENT = 6

export const useRecentlyViewed = () => {
  const recentProducts = useState<any[]>('recently_viewed_products', () => [])
  const hydrated = useState<boolean>('recently_viewed_hydrated', () => false)

  if (import.meta.client && !hydrated.value) {
    hydrated.value = true
    try {
      const saved = window.localStorage.getItem(RECENT_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) {
          recentProducts.value = parsed
        }
      }
    } catch {
      // Ignore storage read failure
    }
  }

  const recordProductView = (product: any) => {
    if (!import.meta.client || !product?.id) return
    const summary = {
      id: product.id,
      slug: product.slug,
      name: product.name,
      price: Number(product.price || 0),
      currency: product.currency || 'NGN',
      type: product.type || 'digital',
      image_path: product.image_path || null,
      average_rating: product.average_rating ?? 0,
      reviews_count: product.reviews_count ?? 0
    }
    const filtered = recentProducts.value.filter(p => Number(p.id) !== Number(product.id))
    const next = [summary, ...filtered].slice(0, MAX_RECENT)
    recentProducts.value = next
    try {
      window.localStorage.setItem(RECENT_KEY, JSON.stringify(next))
    } catch {
      // Ignore quota failure
    }
  }

  const getRecentExcluding = (excludeId: number | string) => {
    return recentProducts.value.filter(p => Number(p.id) !== Number(excludeId)).slice(0, 4)
  }

  return {
    recentProducts,
    recordProductView,
    getRecentExcluding
  }
}
