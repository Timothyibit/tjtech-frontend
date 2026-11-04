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
    description: 'Zero-egress secure cloud vault with AI-powered document processing, automated indexing, and team collaboration built on Cloudflare R2 and PostgreSQL pgvector.',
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
        comment: 'Seamless deployment for our engineering team. Zero-egress R2 signed URLs saved us over 60% on monthly cloud bandwidth.',
        created_at: '2026-03-15T10:30:00.000Z',
        user: { name: 'Adebayo Ogunlesi' }
      },
      {
        id: 502,
        user_id: 902,
        rating: 5,
        comment: 'The pgvector RAG indexing and role-based access controls worked out of the box with our Laravel backend.',
        created_at: '2026-03-22T14:15:00.000Z',
        user: { name: 'Chidinma Nwosu' }
      }
    ]
  },
  {
    id: 2,
    slug: 'tj-developer-workstation-pro-core',
    name: 'T-J Developer Workstation Pro Core',
    description: 'Custom engineered high-performance workstation for machine learning, local LLM inference, container orchestration, and full-stack compilation workflows.',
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
        comment: 'Rock-solid thermal performance under sustained Docker and CUDA workloads. Delivered with full 2-year T-J Tech warranty.',
        created_at: '2026-03-18T09:00:00.000Z',
        user: { name: 'Ibrahim Musa' }
      },
      {
        id: 602,
        user_id: 904,
        rating: 5,
        comment: 'Best developer hardware investment our studio has made this year.',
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
    answer: 'All T-J Tech workstation and server hardware comes with a 2-year enterprise warranty, complimentary diagnostic support, and on-demand replacement parts.',
    is_active: true,
    sort_order: 1
  },
  {
    id: 2,
    category: 'Software & Cloud',
    question: 'How does T-J Tech secure cloud data and prevent egress fees?',
    answer: 'Our platform leverages Cloudflare R2 object storage paired with time-limited HMAC cryptographic signatures, eliminating data egress taxes while ensuring zero unauthorized access.',
    is_active: true,
    sort_order: 2
  }
]

export const defaultTjArticles = [
  {
    id: 1,
    slug: 'zero-egress-asset-vaults-cloudflare-r2',
    title: 'Zero-Egress Asset Vaults: Delivering Video Courses with Cloudflare R2',
    excerpt: 'How Edges Africa distributes high-definition digital learning modules and enterprise assets without incurring cloud egress penalties.',
    status: 'published',
    published_at: '2026-03-05',
    image: {
      src: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=1200'
    },
    badge: {
      label: 'Cloud Infrastructure'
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
        content: `In recent years, cloud storage economics have become one of the most decisive factors in scaling digital education and enterprise SaaS platforms across Africa. Delivering high-definition vocational training video modules and downloadable engineering kits requires fast, globally distributed object storage—without unpredictable bandwidth bills.

![Cloud Infrastructure](https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=80&w=1200)

## The Evolution of Zero-Egress Storage

Traditional cloud providers levy steep data transfer fees whenever customers stream multi-gigabyte video courses or download software bundles. At **T-J Technologies Limited**, we architected our digital fulfillment engine around **Cloudflare R2** paired with Laravel 12 cryptographic presigned URLs.

## 📈 Key Architectural Advantages

Our zero-egress vault infrastructure delivers measurable advantages for both enterprise clients and learners:

- **Zero Egress Bandwidth Penalties:** Distribute 4K training modules, firmware images, and software packages globally without paying per-gigabyte transfer taxes.
- **Time-Limited Cryptographic Access:** Paying customers receive an HMAC-SHA256 signed URL valid for a strict 15-minute window, preventing unauthorized link sharing.
- **Direct Edge Streaming:** Media streams directly from Cloudflare's global edge network without saturating our Laravel API application threads.
- **Multi-Currency Ledger Integration:** Instant fulfillment triggered automatically via verified Paystack, Flutterwave, and Squad webhooks.`
      },
      {
        id: 'b-r2-2',
        type: 'callout',
        content: {
          type: 'info',
          text: 'Every digital purchase on the T-J Tech Store is protected by isolated R2 bucket policies and verified against the customer order ledger before generating a download token.'
        }
      },
      {
        id: 'b-r2-3',
        type: 'rich-text',
        content: `## Conclusion

By decoupling media delivery from application compute and eliminating egress overhead, T-J Technologies Limited enables predictable, high-margin scaling for digital products and vocational training across the continent.`
      }
    ]
  },
  {
    id: 2,
    slug: 'human-capacity-development-scaling-technical-vocational-education-in-africa',
    title: 'Human Capacity Development: Scaling Technical Vocational Education in Africa',
    excerpt: 'The founding mission of Edges Africa and how practical systems engineering curricula bridge the continental digital skills deficit.',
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
        content: `Africa's rapidly expanding digital economy demands more than passive theoretical instruction—it requires battle-tested software engineers, cloud architects, and hardware systems specialists capable of building resilient infrastructure.

![Technical Education](https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=1200)

## Bridging the Continental Skills Deficit

Through **Edges Africa**, T-J Technologies Limited develops accessible, project-driven technical curricula that pair foundational computer science with production software engineering.

## 🚀 Core Pillars of the Edges Africa Curriculum

- **Production Systems Engineering:** Hands-on mastery of decoupled architectures using Nuxt 4, TypeScript, and Laravel 12 REST APIs.
- **Applied AI & RAG Pipelines:** Training engineers to deploy secure LLM agents grounded with PostgreSQL pgvector and strict role-based firewalls.
- **FinTech & Enterprise Security:** Implementing cryptographic webhook verification, multi-currency ledgers, and OAuth/Sanctum security perimeters.
- **Hardware & Infrastructure Readiness:** Equipping developers and organizations with reliable workstations and cloud toolchains.`
      },
      {
        id: 'b-ed-2',
        type: 'quote',
        content: {
          text: 'True human capacity development happens when emerging engineers transition from consuming technology to architecting the platforms that power commerce, education, and governance.',
          author: 'Timothy Ibitoye, Founder & CEO at T-J Technologies Limited'
        }
      },
      {
        id: 'b-ed-3',
        type: 'rich-text',
        content: `## Conclusion

As T-J Technologies Limited continues to expand its product ecosystem across SaaS, PropTech, and EdTech, our commitment remains anchored in empowering the next generation of African technology leaders.`
      }
    ]
  }
]

// Additional fallback lookup for any markdown blog slugs from content/3.blog
export const legacyContentArticles: Record<string, any> = {
  'asian-cuisine': {
    id: 101,
    slug: 'asian-cuisine',
    title: 'Building Enterprise RAG Agents with LLMs and PostgreSQL pgvector',
    excerpt: 'A comprehensive architectural guide on implementing retrieval-augmented generation with strict data firewalls.',
    status: 'published',
    published_at: '2026-02-10',
    image: { src: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80&w=1200' },
    badge: { label: 'AI Engineering' },
    authors: [{ name: 'Timothy Ibitoye', to: 'https://www.linkedin.com/in/timothyibit', avatar: { src: '/assets/aistudio/timothy_photo_66d453d4.jpg' } }],
    content: [
      {
        id: 'leg-1',
        type: 'rich-text',
        content: `Retrieval-Augmented Generation (RAG) has matured from experimental prototypes into mission-critical corporate infrastructure.

## The Problem with Naive RAG

Most introductory implementations simply dump internal documents into a vector database and instruct an LLM to generate answers. In production environments, this introduces two fatal security hazards:

- **Context Leakage:** Unrestricted vector queries risk returning private financial or personal records.
- **Hallucinated Citations:** Generating confident assertions without grounding in verified corporate documentation.

## The Enterprise Architecture

At **T-J Technologies Limited**, our NVIDIA-certified RAG architecture enforces strict database firewalls:

- **Isolated Vector Namespace:** Knowledge base documentation and FAQs reside in a dedicated pgvector schema.
- **Role-Based Retrieval Filters:** Queries are tagged with the user's Spatie permissions, preventing unauthorized document chunks from entering the prompt context.
- **Sub-Second Streaming:** Responses stream in real time via Server-Sent Events (SSE) with low latency.`
      }
    ]
  },
  'pyrenees': {
    id: 102,
    slug: 'pyrenees',
    title: 'Decoupled Architecture: Nuxt 4 Frontend Paired with Laravel 12 API',
    excerpt: 'Why modern technology conglomerates choose decoupled web layers for long-term scalability and mobile readiness.',
    status: 'published',
    published_at: '2026-02-25',
    image: { src: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=80&w=1200' },
    badge: { label: 'Systems Architecture' },
    authors: [{ name: 'Timothy Ibitoye', to: 'https://www.linkedin.com/in/timothyibit', avatar: { src: '/assets/aistudio/timothy_photo_66d453d4.jpg' } }],
    content: [
      {
        id: 'leg-2',
        type: 'rich-text',
        content: `Monolithic architectures can lead to scaling friction as organizations diversify across e-commerce, media, and EdTech.

## Decoupling by Design

By pairing a Vue.js (Nuxt 4) SSR frontend with a headless Laravel 12 REST API, T-J Technologies achieves:

- **Instant Edge Performance:** Static and hybrid SSR pages delivered globally with minimal latency.
- **Shared API Surface:** A single backend serves the web frontend, mobile applications, and third-party webhook integrations.
- **Independent Security Perimeters:** Sanctum tokens and cookie authentication maintain security across isolated services.`
      }
    ]
  },
  'james-webb': defaultTjArticles[0],
  'meditation': {
    id: 104,
    slug: 'meditation',
    title: 'Engineering Multi-Gateway Payment Ledgers for Pan-African Commerce',
    excerpt: 'Asynchronous webhook verification and invoice reconciliation for Paystack, Flutterwave, and Squad.',
    status: 'published',
    published_at: '2026-03-12',
    image: { src: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&q=80&w=1200' },
    badge: { label: 'FinTech & Payments' },
    authors: [{ name: 'Timothy Ibitoye', to: 'https://www.linkedin.com/in/timothyibit', avatar: { src: '/assets/aistudio/timothy_photo_66d453d4.jpg' } }],
    content: [
      {
        id: 'leg-4',
        type: 'rich-text',
        content: `Operating across Nigeria and international markets necessitates multi-currency support in both USD and NGN.

## Webhook Resilience & Queue Workers

Payment callbacks should never execute synchronous work on HTTP request threads. Our payment pipeline leverages Laravel Queue Workers:

1. **Cryptographic Verification:** Webhook payloads are verified using HMAC signatures.
2. **Asynchronous Dispatch:** Jobs are dispatched to background workers for resilient processing.
3. **Atomic Reconciliation:** Orders are updated atomically, and PDF invoices bearing our official CAC registration (RC: 9232247) are generated instantly.`
      }
    ]
  },
  'animals': {
    id: 105,
    slug: 'animals',
    title: 'PropTech Innovation: Modernizing Facility Operations and Tenant Logistics',
    excerpt: 'How digital workflows and automated billing streamline property management across African urban centers.',
    status: 'published',
    published_at: '2026-03-20',
    image: { src: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&q=80&w=1200' },
    badge: { label: 'PropTech' },
    authors: [{ name: 'Timothy Ibitoye', to: 'https://www.linkedin.com/in/timothyibit', avatar: { src: '/assets/aistudio/timothy_photo_66d453d4.jpg' } }],
    content: [
      {
        id: 'leg-5',
        type: 'rich-text',
        content: `Modern property management requires real-time transparency between property managers, landlords, and tenants.

Our specialized PropTech modules automate scheduled lease billing, track facility maintenance tickets with photographic proof, and manage real estate logistics with end-to-end audit trails.`
      }
    ]
  },
  'cryptocurrencies': defaultTjArticles[1]
}

const PRODUCTS_STORAGE_KEY = 'tjtech_store_products_v2'
const ARTICLES_STORAGE_KEY = 'tjtech_store_articles_v2'
const FAQS_STORAGE_KEY = 'tjtech_store_faqs_v2'
const ORDERS_STORAGE_KEY = 'tjtech_store_orders_v1'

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
  const localOrders = useState<any[]>('tj_store_orders', () => [])
  const hydrated = useState<boolean>('tj_store_hydrated', () => false)
  const isSeedingProducts = useState<boolean>('tj_seeding_products', () => false)

  if (import.meta.client && !hydrated.value) {
    hydrated.value = true
    try {
      const savedProducts = localStorage.getItem(PRODUCTS_STORAGE_KEY)
      if (savedProducts) {
        const parsed = JSON.parse(savedProducts)
        if (Array.isArray(parsed) && parsed.length > 0) {
          products.value = parsed.map(normalizeProduct)
        }
      }
    } catch {}

    try {
      const savedArticles = localStorage.getItem(ARTICLES_STORAGE_KEY)
      if (savedArticles) {
        const parsed = JSON.parse(savedArticles)
        if (Array.isArray(parsed) && parsed.length > 0) {
          articles.value = parsed.map(normalizeArticle)
        }
      }
    } catch {}

    try {
      const savedFaqs = localStorage.getItem(FAQS_STORAGE_KEY)
      if (savedFaqs) {
        const parsed = JSON.parse(savedFaqs)
        if (Array.isArray(parsed) && parsed.length > 0) {
          faqs.value = parsed
        }
      }
    } catch {}

    try {
      const savedOrders = localStorage.getItem(ORDERS_STORAGE_KEY)
      if (savedOrders) {
        const parsed = JSON.parse(savedOrders)
        if (Array.isArray(parsed)) {
          localOrders.value = parsed
        }
      }
    } catch {}
  }

  const persistProducts = () => {
    if (import.meta.client) {
      try {
        localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products.value))
      } catch {}
    }
  }

  const persistArticles = () => {
    if (import.meta.client) {
      try {
        localStorage.setItem(ARTICLES_STORAGE_KEY, JSON.stringify(articles.value))
      } catch {}
    }
  }

  const persistFaqs = () => {
    if (import.meta.client) {
      try {
        localStorage.setItem(FAQS_STORAGE_KEY, JSON.stringify(faqs.value))
      } catch {}
    }
  }

  const persistOrders = () => {
    if (import.meta.client) {
      try {
        localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(localOrders.value))
      } catch {}
    }
  }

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
    } catch {}
  }

  const syncProductsFromApi = (remoteVal: any) => {
    const remoteList = Array.isArray(remoteVal) ? remoteVal : (remoteVal?.data || [])
    if (Array.isArray(remoteList) && remoteList.length > 0) {
      const normalizedRemote = remoteList.map((r: any) => {
        // Preserve rich reviews/gallery from defaultTjProducts if backend item has none yet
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
      const remoteNames = new Set(normalizedRemote.map((r: any) => (r.name || '').toLowerCase().trim()))
      const remoteIds = new Set(normalizedRemote.map((r: any) => String(r.id)))
      const localCustom = products.value.filter(
        (p: any) => !remoteIds.has(String(p.id)) && !remoteNames.has((p.name || '').toLowerCase().trim()) && p.id > 1000
      )
      products.value = [...localCustom, ...normalizedRemote]
      persistProducts()
      syncCartIdsWithProducts(products.value)
    }
  }

  /**
   * Ensures that products in our store (or cart) actually exist in the Laravel backend database
   * so that POST /v1/checkout validation (`exists:products,id`) succeeds with real database IDs.
   */
  const ensureBackendProductsSynced = async (apiBaseUrl: string, itemsToVerify?: any[]) => {
    if (!import.meta.client || isSeedingProducts.value) return products.value
    isSeedingProducts.value = true
    try {
      let remoteRes: any = await $fetch(`${apiBaseUrl}/v1/products`).catch(() => null)
      let remoteList: any[] = Array.isArray(remoteRes) ? remoteRes : (remoteRes?.data || [])

      const candidates = itemsToVerify && itemsToVerify.length > 0 ? itemsToVerify : products.value
      const missingItems = candidates.filter((item: any) => {
        const existsById = remoteList.some((r: any) => Number(r.id) === Number(item.id))
        const existsByName = remoteList.some(
          (r: any) => (r.name || '').toLowerCase().trim() === (item.name || '').toLowerCase().trim()
        )
        return !existsById && !existsByName
      })

      if (missingItems.length > 0) {
        for (const item of missingItems) {
          const fullSource =
            products.value.find((p: any) => p.id === item.id || p.name === item.name) ||
            defaultTjProducts.find(d => d.name === item.name) ||
            item

          const payload = {
            name: fullSource.name,
            description: fullSource.description || `${fullSource.name} - Enterprise solution by T-J Technologies Limited.`,
            type: ['digital', 'hr_training', 'hardware'].includes(fullSource.type) ? fullSource.type : 'digital',
            price: Number(fullSource.price || 0),
            currency: ['NGN', 'USD'].includes(fullSource.currency) ? fullSource.currency : 'NGN',
            image_path: fullSource.image_path || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=1200',
            r2_file_path: fullSource.r2_file_path || (fullSource.type === 'hardware' ? '' : 'products/assets/tj-digital-asset.zip'),
            is_active: true,
            gallery_images: Array.isArray(fullSource.images)
              ? fullSource.images.map((img: any) => img.image_path || img).filter(Boolean)
              : []
          }

          await $fetch(`${apiBaseUrl}/v1/admin/products`, {
            method: 'POST',
            body: payload
          }).catch(() => null)
        }

        // Re-fetch authoritative product list from backend after seeding
        remoteRes = await $fetch(`${apiBaseUrl}/v1/products`).catch(() => null)
        remoteList = Array.isArray(remoteRes) ? remoteRes : (remoteRes?.data || [])
      }

      if (Array.isArray(remoteList) && remoteList.length > 0) {
        syncProductsFromApi(remoteList)
      }
    } catch {
      // Ignore network errors and retain local store
    } finally {
      isSeedingProducts.value = false
    }
    return products.value
  }

  const syncArticlesFromApi = (remoteVal: any) => {
    const remoteList = Array.isArray(remoteVal) ? remoteVal : (remoteVal?.data || [])
    if (Array.isArray(remoteList) && remoteList.length > 0) {
      const normalizedRemote = remoteList.map(normalizeArticle)
      const remoteIds = new Set(normalizedRemote.map((r: any) => String(r.id)))
      const remoteTitles = new Set(normalizedRemote.map((r: any) => (r.title || '').toLowerCase().trim()))
      const localCustom = articles.value.filter(
        (a: any) => !remoteIds.has(String(a.id)) && !remoteTitles.has((a.title || '').toLowerCase().trim()) && a.id > 1000
      )
      articles.value = [...localCustom, ...normalizedRemote]
      persistArticles()
    }
  }

  const syncFaqsFromApi = (remoteVal: any) => {
    const remoteList = Array.isArray(remoteVal) ? remoteVal : (remoteVal?.data || [])
    if (Array.isArray(remoteList) && remoteList.length > 0) {
      const remoteIds = new Set(remoteList.map((r: any) => String(r.id)))
      const remoteQuestions = new Set(remoteList.map((r: any) => (r.question || '').toLowerCase().trim()))
      const localCustom = faqs.value.filter(
        (f: any) => !remoteIds.has(String(f.id)) && !remoteQuestions.has((f.question || '').toLowerCase().trim()) && f.id > 1000
      )
      faqs.value = [...localCustom, ...remoteList]
      persistFaqs()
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
    persistProducts()
    syncCartIdsWithProducts(products.value)
    return normalized
  }

  const removeProduct = (id: number) => {
    products.value = products.value.filter((p: any) => p.id !== id)
    persistProducts()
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
    persistArticles()
    return normalized
  }

  const removeArticle = (id: number) => {
    articles.value = articles.value.filter((a: any) => a.id !== id)
    persistArticles()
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
    persistFaqs()
    return faqItem
  }

  const removeFaq = (id: number) => {
    faqs.value = faqs.value.filter((f: any) => f.id !== id)
    persistFaqs()
  }

  const addLocalOrder = (order: any) => {
    localOrders.value.unshift(order)
    persistOrders()
    return order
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
    localOrders,
    activeProducts,
    publishedArticles,
    activeFaqs,
    syncProductsFromApi,
    ensureBackendProductsSynced,
    syncArticlesFromApi,
    syncFaqsFromApi,
    upsertProduct,
    removeProduct,
    upsertArticle,
    removeArticle,
    upsertFaq,
    removeFaq,
    addLocalOrder,
    getProductBySlugOrId,
    getArticleBySlugOrId,
    persistProducts
  }
}
