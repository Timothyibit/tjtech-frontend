import { computed } from 'vue'

export const slugifyText = (text: string) => {
  return (text || '')
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export const defaultTjProducts = [
  {
    id: 1,
    slug: 'tj-enterprise-ai-cloud-vault-suite',
    name: 'T-J Enterprise AI & Cloud Vault Suite',
    description: 'Secure cloud workspace with smart document search, organized folders, and private team collaboration built for growing businesses.',
    type: 'digital',
    price: 150000,
    currency: 'NGN',
    image_path: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=1200',
    r2_file_path: 'products/assets/tj-enterprise-cloud-vault-suite.zip',
    is_active: true,
    average_rating: 4.9,
    reviews_count: 2,
    images: [
      { id: 101, image_path: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=80&w=1200' },
      { id: 102, image_path: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80&w=1200' }
    ],
    reviews: [
      {
        id: 501,
        user_id: 901,
        rating: 5,
        comment: 'Smooth setup for our team. Uploading and sharing large project files has been fast and reliable.',
        created_at: '2026-03-15T10:30:00.000Z',
        user: { name: 'Adebayo Ogunlesi' }
      },
      {
        id: 502,
        user_id: 902,
        rating: 5,
        comment: 'Smart file search and team permissions worked right out of the box for our daily workflow.',
        created_at: '2026-03-22T14:15:00.000Z',
        user: { name: 'Chidinma Nwosu' }
      }
    ]
  },
  {
    id: 2,
    slug: 'tj-developer-workstation-pro-core',
    name: 'T-J Developer Workstation Pro Core',
    description: 'High-performance workstation built for software development, AI workflows, data analysis, and heavy everyday multitasking.',
    type: 'hardware',
    price: 850000,
    currency: 'NGN',
    image_path: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&q=80&w=1200',
    r2_file_path: '',
    is_active: true,
    average_rating: 5.0,
    reviews_count: 2,
    images: [
      { id: 201, image_path: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&q=80&w=1200' },
      { id: 202, image_path: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80&w=1200' }
    ],
    reviews: [
      {
        id: 601,
        user_id: 903,
        rating: 5,
        comment: 'Runs quietly and stays cool even under heavy workloads. Arrived quickly with a full 2-year T-J Tech warranty.',
        created_at: '2026-03-18T09:00:00.000Z',
        user: { name: 'Ibrahim Musa' }
      },
      {
        id: 602,
        user_id: 904,
        rating: 5,
        comment: 'Best hardware investment our studio has made this year.',
        created_at: '2026-03-26T16:40:00.000Z',
        user: { name: 'Funke Akindele-Bello' }
      }
    ]
  }
]

export const defaultTjFaqs = [
  {
    id: 1,
    category: 'Hardware & Warranty',
    question: 'What warranty and support is included with T-J Tech hardware?',
    answer: 'All T-J Tech workstation and server hardware comes with a 2-year warranty, complimentary diagnostic support, and reliable replacement parts.',
    is_active: true,
    sort_order: 1
  },
  {
    id: 2,
    category: 'Downloads & Security',
    question: 'How does T-J Tech keep my digital files and downloads secure?',
    answer: 'Every digital product is stored privately and delivered through time-protected download links inside your verified account.',
    is_active: true,
    sort_order: 2
  }
]

export const defaultTjArticles = [
  {
    id: 1,
    slug: 'fast-reliable-delivery-digital-courses',
    title: 'Fast & Reliable Delivery for Digital Courses and Downloads',
    excerpt: 'How Edges Africa delivers high-definition video lessons and digital kits smoothly to learners across the continent.',
    status: 'published',
    published_at: '2026-03-05',
    image: {
      src: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=1200'
    },
    badge: {
      label: 'Digital Delivery'
    },
    authors: [
      {
        name: 'Timothy Ibitoye',
        to: 'https://www.linkedin.com/in/timothyibit',
        avatar: {
          src: '/assets/aistudio/timothy_photo_66d453d4.jpg'
        }
      }
    ],
    content: [
      {
        id: 'b-r2-1',
        type: 'rich-text',
        content: `Delivering high-definition training videos and digital resource kits across Africa requires fast, dependable delivery that stays smooth as student numbers grow.

![Digital Delivery](https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=80&w=1200)

## Smooth, Protected Access for Every Buyer

Traditional file hosting often slows down during peak study hours. At **T-J Technologies Limited**, our digital delivery prioritizes speed, ease of use, and buyer peace of mind:

- **Private Account Links:** Once payment is confirmed, buyers unlock time-protected access directly in their dashboard so paid files cannot be shared without permission.
- **Smooth Streaming & Downloads:** Videos and course files open quickly across mobile and broadband connections without slowing down checkout.
- **Automatic Order Unlocking:** Purchases in Naira or USD become available right away with an official receipt in My Orders & Downloads.`
      },
      {
        id: 'b-r2-2',
        type: 'callout',
        content: {
          type: 'info',
          text: 'Every digital purchase on the T-J Tech Store is tied directly to your verified customer account so you can access your files safely whenever you sign in.'
        }
      },
      {
        id: 'b-r2-3',
        type: 'rich-text',
        content: `## Conclusion

By focusing on fast regional delivery and straightforward account access, T-J Technologies Limited makes online learning and digital software seamless across Africa.`
      }
    ]
  },
  {
    id: 2,
    slug: 'human-capacity-development-scaling-technical-vocational-education-in-africa',
    title: 'Human Capacity Development: Scaling Technical Vocational Education in Africa',
    excerpt: 'The founding mission of Edges Africa and how hands-on technology training bridges the continental skills gap.',
    status: 'published',
    published_at: '2026-03-28',
    image: {
      src: 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?auto=format&fit=crop&q=80&w=1200'
    },
    badge: {
      label: 'EdTech & Leadership'
    },
    authors: [
      {
        name: 'Timothy Ibitoye',
        to: 'https://www.linkedin.com/in/timothyibit',
        avatar: {
          src: '/assets/aistudio/timothy_photo_66d453d4.jpg'
        }
      }
    ],
    content: [
      {
        id: 'b-ed-1',
        type: 'rich-text',
        content: `Africa's growing digital economy needs more than theory—it needs skilled software builders, cloud practitioners, and IT specialists ready to create dependable products.

![Technical Education](https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=1200)

## Bridging the Continental Skills Gap

Through **Edges Africa**, T-J Technologies Limited designs practical, project-based courses that connect classroom concepts with real-world teamwork.

## Core Pillars of the Edges Africa Curriculum

- **Practical Product Building:** Guided training in designing responsive websites, customer dashboards, and reliable web platforms.
- **Smart Automation & Support:** Teaching teams how to build helpful customer tools while respecting data privacy and security.
- **Safe Online Payments & Accounts:** Building trustworthy checkout flows, user protection, and clear account permissions.
- **Hardware & Tool Readiness:** Supporting learners and teams with dependable workstations and modern work tools.`
      },
      {
        id: 'b-ed-2',
        type: 'quote',
        content: {
          text: 'True human capacity development happens when emerging talent transitions from using technology to building platforms that power everyday commerce, education, and services.',
          author: 'Timothy Ibitoye, Founder & CEO at T-J Technologies Limited'
        }
      },
      {
        id: 'b-ed-3',
        type: 'rich-text',
        content: `## Conclusion

As T-J Technologies Limited continues expanding its digital courses and software platforms, our commitment stays centered on empowering people with practical, career-ready skills.`
      }
    ]
  }
]

// Additional fallback lookup for any markdown blog slugs from content/3.blog
export const legacyContentArticles: Record<string, any> = {
  'asian-cuisine': {
    id: 101,
    slug: 'asian-cuisine',
    title: 'Designing Smart Support That Keeps Customer Data Private',
    excerpt: 'How well-structured help tools answer customer questions quickly using verified company knowledge without exposing private records.',
    status: 'published',
    published_at: '2026-02-10',
    image: { src: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80&w=1200' },
    badge: { label: 'Customer Experience' },
    authors: [{ name: 'Timothy Ibitoye', to: 'https://www.linkedin.com/in/timothyibit', avatar: { src: '/assets/aistudio/timothy_photo_66d453d4.jpg' } }],
    content: [
      {
        id: 'leg-1',
        type: 'rich-text',
        content: `Automated support works best when it gives clear, accurate answers rooted strictly in helpful product guides and verified company policies.

## Why Guardrails Matter

Without proper boundaries, generic help tools can confuse visitors with guesswork or expose sensitive details:

- **Strict Privacy Boundaries:** Support tools should only use approved public guides and product details—never private account records.
- **Reliable Guidance:** Customers get clear answers about warranty terms, downloads, and orders, plus a fast handoff to our support team whenever needed.

## Our Approach at T-J Technologies

At **T-J Technologies Limited**, our support tools put privacy and clarity first, connecting customers directly with real specialists whenever human help is best.`
      }
    ]
  },
  'pyrenees': {
    id: 102,
    slug: 'pyrenees',
    title: 'Designing Fast Web Platforms Built to Grow With Your Business',
    excerpt: 'Why clean, modular software design helps growing companies launch quickly on web today and expand smoothly tomorrow.',
    status: 'published',
    published_at: '2026-02-25',
    image: { src: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=80&w=1200' },
    badge: { label: 'Product Design' },
    authors: [{ name: 'Timothy Ibitoye', to: 'https://www.linkedin.com/in/timothyibit', avatar: { src: '/assets/aistudio/timothy_photo_66d453d4.jpg' } }],
    content: [
      {
        id: 'leg-2',
        type: 'rich-text',
        content: `Rigid all-in-one templates often slow teams down as businesses expand into online stores, digital learning, and customer portals.

## Modular by Design

By structuring each part of a platform cleanly, organizations benefit every day:

- **Fast Page Loads Everywhere:** Storefront and account pages work smoothly across desktop and mobile devices.
- **Ready for Growth:** Adding a mobile app or new features later is straightforward without rebuilding from scratch.
- **Stronger Account Safety:** Two-factor verification and clear permissions protect customer accounts.`
      }
    ]
  },
  'james-webb': defaultTjArticles[0],
  'meditation': {
    id: 104,
    slug: 'meditation',
    title: 'Seamless Multi-Currency Online Payments for Pan-African Commerce',
    excerpt: 'Providing smooth Naira and US Dollar checkout, instant verification, and automatic order receipts with trusted payment providers.',
    status: 'published',
    published_at: '2026-03-12',
    image: { src: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&q=80&w=1200' },
    badge: { label: 'Commerce & Payments' },
    authors: [{ name: 'Timothy Ibitoye', to: 'https://www.linkedin.com/in/timothyibit', avatar: { src: '/assets/aistudio/timothy_photo_66d453d4.jpg' } }],
    content: [
      {
        id: 'leg-4',
        type: 'rich-text',
        content: `Serving customers in Nigeria and internationally means making checkout effortless in both Naira (NGN) and US Dollars (USD).

## Reliable Order Confirmation Every Time

Great checkout experiences never leave buyers guessing whether their payment went through:

1. **Trusted Payment Providers:** Customers pay easily with Paystack, Flutterwave, or Squad.
2. **Automatic Confirmation:** Payments verify quickly so digital downloads unlock without waiting.
3. **Clear Receipts & Records:** Every order generates an official T-J Technologies Limited receipt (RC: 9232247) inside your dashboard.`
      }
    ]
  },
  'animals': {
    id: 105,
    slug: 'animals',
    title: 'Modernizing Property Operations and Tenant Services',
    excerpt: 'How digital tools and clear billing streamline property management across growing cities.',
    status: 'published',
    published_at: '2026-03-20',
    image: { src: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&q=80&w=1200' },
    badge: { label: 'PropTech' },
    authors: [{ name: 'Timothy Ibitoye', to: 'https://www.linkedin.com/in/timothyibit', avatar: { src: '/assets/aistudio/timothy_photo_66d453d4.jpg' } }],
    content: [
      {
        id: 'leg-5',
        type: 'rich-text',
        content: `Modern property management requires clear communication between property managers, landlords, and tenants.

Our property tools help simplify rent schedules, track maintenance requests with photos, and keep clear billing records in one convenient portal.`
      }
    ]
  },
  'cryptocurrencies': defaultTjArticles[1]
}

export const normalizeProduct = (p: any) => {
  const slug = p.slug || slugifyText(p.name) || `product-${p.id}`
  const images = Array.isArray(p.images)
    ? p.images
    : Array.isArray(p.gallery_images)
      ? p.gallery_images.map((url: string, idx: number) => ({ id: idx + 1, image_path: url }))
      : []
  const reviews = Array.isArray(p.reviews) ? p.reviews : []
  const reviewsCount = p.reviews_count ?? reviews.length
  const avgRating = p.average_rating ?? (
    reviews.length > 0
      ? Number((reviews.reduce((sum: number, r: any) => sum + Number(r.rating || 5), 0) / reviews.length).toFixed(1))
      : 5.0
  )

  return {
    ...p,
    slug,
    price: Number(p.price ?? 0),
    currency: p.currency || 'NGN',
    is_active: p.is_active !== undefined ? Boolean(p.is_active) : true,
    images,
    reviews,
    reviews_count: reviewsCount,
    average_rating: avgRating
  }
}

export const normalizeArticle = (a: any) => {
  const slug = a.slug || slugifyText(a.title) || `article-${a.id}`
  let parsedContent = a.content
  if (typeof parsedContent === 'string') {
    try {
      parsedContent = JSON.parse(parsedContent)
    } catch {
      parsedContent = [{ id: 'rt-1', type: 'rich-text', content: parsedContent }]
    }
  }
  if (!Array.isArray(parsedContent) || parsedContent.length === 0) {
    parsedContent = [
      {
        id: `rt-${a.id || 1}`,
        type: 'rich-text',
        content: a.excerpt || a.description || ''
      }
    ]
  } else {
    parsedContent = parsedContent.map((b: any, idx: number) => {
      if (b.type === 'paragraph' && Array.isArray(b.children)) {
        return {
          id: b.id || `p-${idx}`,
          type: 'rich-text',
          content: b.children.map((c: any) => c.text || '').join('')
        }
      }
      if (b.type === 'heading' && Array.isArray(b.children)) {
        const hashes = '#'.repeat(b.level || 2)
        return {
          id: b.id || `h-${idx}`,
          type: 'rich-text',
          content: `${hashes} ${b.children.map((c: any) => c.text || '').join('')}`
        }
      }
      return b
    })
  }

  return {
    ...a,
    slug,
    excerpt: a.excerpt || a.description || '',
    status: a.status || 'published',
    published_at: a.published_at || a.date || a.created_at || '2026-03-05',
    image: typeof a.image === 'string' ? { src: a.image } : (a.image || { src: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=1200' }),
    badge: a.badge || { label: 'T-J Tech Insights' },
    authors: Array.isArray(a.authors) && a.authors.length > 0
      ? a.authors
      : [
          {
            name: 'Timothy Ibitoye',
            to: 'https://www.linkedin.com/in/timothyibit',
            avatar: { src: '/assets/aistudio/timothy_photo_66d453d4.jpg' }
          }
        ],
    content: parsedContent
  }
}

export const useTjStoreData = () => {
  const products = useState<any[]>('tj_store_products', () => defaultTjProducts.map(normalizeProduct))
  const articles = useState<any[]>('tj_store_articles', () => defaultTjArticles.map(normalizeArticle))
  const faqs = useState<any[]>('tj_store_faqs', () => [...defaultTjFaqs])

  const syncCartIdsWithProducts = (productList: any[]) => {
    if (!import.meta.client) return
    try {
      const cartState = useState<any[]>('cart', () => [])
      if (!Array.isArray(cartState.value) || cartState.value.length === 0) return
      for (const cartItem of cartState.value) {
        const exactIdMatch = productList.find((p: any) => Number(p.id) === Number(cartItem.id))
        if (!exactIdMatch) {
          const nameOrSlugMatch = productList.find(
            (p: any) =>
              p.name?.toLowerCase().trim() === cartItem.name?.toLowerCase().trim() ||
              slugifyText(p.name) === slugifyText(cartItem.name)
          )
          if (nameOrSlugMatch) {
            cartItem.id = nameOrSlugMatch.id
          }
        }
      }
    } catch {
      // Ignore cart ID sync failure
    }
  }

  const syncProductsFromApi = (remoteVal: any) => {
    const remoteList = Array.isArray(remoteVal) ? remoteVal : (remoteVal?.data || [])
    if (Array.isArray(remoteList) && remoteList.length > 0) {
      const normalizedRemote = remoteList.map((r: any) => {
        const defaultMatch = defaultTjProducts.find(
          d => d.name.toLowerCase() === (r.name || '').toLowerCase() || d.slug === r.slug
        )
        return normalizeProduct({
          ...(defaultMatch || {}),
          ...r,
          images: (Array.isArray(r.images) && r.images.length > 0) ? r.images : (defaultMatch?.images || []),
          reviews: (Array.isArray(r.reviews) && r.reviews.length > 0) ? r.reviews : (defaultMatch?.reviews || [])
        })
      })
      products.value = normalizedRemote
      syncCartIdsWithProducts(products.value)
    }
  }

  const syncArticlesFromApi = (remoteVal: any) => {
    const remoteList = Array.isArray(remoteVal) ? remoteVal : (remoteVal?.data || [])
    if (Array.isArray(remoteList) && remoteList.length > 0) {
      articles.value = remoteList.map(normalizeArticle)
    }
  }

  const syncFaqsFromApi = (remoteVal: any) => {
    const remoteList = Array.isArray(remoteVal) ? remoteVal : (remoteVal?.data || [])
    if (Array.isArray(remoteList) && remoteList.length > 0) {
      faqs.value = remoteList
    }
  }

  const upsertProduct = (item: any, existingId?: number | null) => {
    const normalized = normalizeProduct({
      ...item,
      id: item.id || existingId || Date.now()
    })
    const targetId = existingId || item.id
    if (targetId) {
      const idx = products.value.findIndex(
        (p: any) => p.id === targetId || (p.name && item.name && p.name.toLowerCase() === item.name.toLowerCase())
      )
      if (idx !== -1) {
        products.value[idx] = { ...products.value[idx], ...normalized }
      } else {
        products.value.unshift(normalized)
      }
    } else {
      products.value.unshift(normalized)
    }
    syncCartIdsWithProducts(products.value)
    return normalized
  }

  const removeProduct = (id: number) => {
    products.value = products.value.filter((p: any) => p.id !== id)
  }

  const upsertArticle = (item: any, existingId?: number | null) => {
    const normalized = normalizeArticle({
      ...item,
      id: item.id || existingId || Date.now()
    })
    const targetId = existingId || item.id
    if (targetId) {
      const idx = articles.value.findIndex((a: any) => a.id === targetId)
      if (idx !== -1) {
        articles.value[idx] = { ...articles.value[idx], ...normalized }
      } else {
        articles.value.unshift(normalized)
      }
    } else {
      articles.value.unshift(normalized)
    }
    return normalized
  }

  const removeArticle = (id: number) => {
    articles.value = articles.value.filter((a: any) => a.id !== id)
  }

  const upsertFaq = (item: any, existingId?: number | null) => {
    const faqItem = {
      ...item,
      id: item.id || existingId || Date.now()
    }
    const targetId = existingId || item.id
    if (targetId) {
      const idx = faqs.value.findIndex((f: any) => f.id === targetId)
      if (idx !== -1) {
        faqs.value[idx] = { ...faqs.value[idx], ...faqItem }
      } else {
        faqs.value.unshift(faqItem)
      }
    } else {
      faqs.value.unshift(faqItem)
    }
    return faqItem
  }

  const removeFaq = (id: number) => {
    faqs.value = faqs.value.filter((f: any) => f.id !== id)
  }

  const getProductBySlugOrId = (slugOrId: string | number) => {
    const target = String(slugOrId).toLowerCase()
    const found = products.value.find(
      (p: any) =>
        String(p.slug).toLowerCase() === target ||
        String(p.id) === target ||
        slugifyText(p.name) === target
    )
    if (!found) return null
    const related = products.value.filter((p: any) => p.id !== found.id).slice(0, 4)
    return {
      ...found,
      related_products: found.related_products?.length ? found.related_products : related
    }
  }

  const getArticleBySlugOrId = (slugOrId: string | number) => {
    const target = String(slugOrId).toLowerCase()
    const found = articles.value.find(
      (a: any) =>
        String(a.slug).toLowerCase() === target ||
        String(a.id) === target ||
        slugifyText(a.title) === target
    )
    if (found) return normalizeArticle(found)
    if (legacyContentArticles[target]) {
      return normalizeArticle(legacyContentArticles[target])
    }
    return null
  }

  const activeProducts = computed(() => products.value.filter((p: any) => p.is_active !== false))
  const publishedArticles = computed(() => articles.value.filter((a: any) => a.status !== 'archived'))
  const activeFaqs = computed(() =>
    [...faqs.value]
      .filter((f: any) => f.is_active !== false)
      .sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
  )

  return {
    products,
    articles,
    faqs,
    activeProducts,
    publishedArticles,
    activeFaqs,
    syncProductsFromApi,
    syncArticlesFromApi,
    syncFaqsFromApi,
    upsertProduct,
    removeProduct,
    upsertArticle,
    removeArticle,
    upsertFaq,
    removeFaq,
    getProductBySlugOrId,
    getArticleBySlugOrId
  }
}
