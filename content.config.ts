import { defineContentConfig, defineCollection, z } from '@nuxt/content'

// ==========================================
// SHARED UTILITIES & ENUMS
// ==========================================
const variantEnum = z.enum(['solid', 'outline', 'subtle', 'soft', 'ghost', 'link'])
const colorEnum = z.enum(['primary', 'secondary', 'neutral', 'error', 'warning', 'success', 'info'])
const sizeEnum = z.enum(['xs', 'sm', 'md', 'lg', 'xl'])
const orientationEnum = z.enum(['vertical', 'horizontal'])

const createBaseSchema = () => z.object({
  title: z.string().nonempty(),
  description: z.string().nonempty()
})

const createFeatureItemSchema = () => z.object({
  title: z.string().optional(),
  name: z.string().optional(),
  description: z.string().nonempty(),
  icon: z.string().nonempty().editor({ input: 'icon' })
})

const createLinkSchema = () => z.object({
  label: z.string().nonempty(),
  to: z.string().nonempty(),
  icon: z.string().optional().editor({ input: 'icon' }),
  trailingIcon: z.string().optional().editor({ input: 'icon' }),
  size: sizeEnum.optional(),
  trailing: z.boolean().optional(),
  target: z.string().optional(),
  color: colorEnum.optional(),
  variant: variantEnum.optional()
})

const createImageSchema = () => z.object({
  src: z.string().nonempty().editor({ input: 'media' }),
  alt: z.string().optional(),
  loading: z.enum(['lazy', 'eager']).optional(),
  srcset: z.string().optional()
})

const createButtonSchema = () => z.object({
  label: z.string(),
  icon: z.string().optional(),
  to: z.string().optional(),
  color: colorEnum.optional(),
  size: sizeEnum.optional(),
  variant: variantEnum.optional(),
  target: z.enum(['_blank', '_self']).optional()
})

const createAuthorSchema = () => z.object({
  name: z.string(),
  description: z.string().optional(),
  username: z.string().optional(),
  twitter: z.string().optional(),
  to: z.string().optional(),
  avatar: createImageSchema().optional()
})

// ==========================================
// MAIN CONFIGURATION
// ==========================================
export default defineContentConfig({
  collections: {

    // ------------------------------------------
    // 1. SAAS COLLECTIONS (Strict schemas maintained for stability)
    // ------------------------------------------
    index: defineCollection({
      source: '0.index.yml',
      type: 'page',
      schema: z.object({
        seo: z.any().optional(),
        navigation: z.boolean().optional(),
        hero: z.object(({
          links: z.array(createLinkSchema())
        })),
        sections: z.array(
          createBaseSchema().extend({
            id: z.string().optional(),
            orientation: orientationEnum.optional(),
            reverse: z.boolean().optional(),
            features: z.array(createFeatureItemSchema())
          })
        ),
        features: createBaseSchema().extend({
          items: z.array(createFeatureItemSchema())
        }),
        testimonials: createBaseSchema().extend({
          headline: z.string().optional(),
          items: z.array(
            z.object({
              quote: z.string().nonempty(),
              user: z.object({
                name: z.string().nonempty(),
                description: z.string().nonempty(),
                to: z.string().optional(),
                target: z.string().optional(),
                avatar: createImageSchema()
              })
            })
          )
        }),
        cta: createBaseSchema().extend({
          links: z.array(createLinkSchema())
        })
      })
    }),
    docs: defineCollection({
      source: '1.docs/**/*',
      type: 'page'
    }),
    pricing: defineCollection({
      source: '2.pricing.yml',
      type: 'page',
      schema: z.object({
        plans: z.array(
          z.object({
            title: z.string().nonempty(),
            description: z.string().nonempty(),
            price: z.object({
              month: z.string().nonempty(),
              year: z.string().nonempty()
            }),
            billing_period: z.string().nonempty(),
            billing_cycle: z.string().nonempty(),
            button: createLinkSchema(),
            features: z.array(z.string().nonempty()),
            highlight: z.boolean().optional()
          })
        ),
        logos: z.object({
          title: z.string().nonempty(),
          icons: z.array(z.string())
        }),
        faq: createBaseSchema().extend({
          items: z.array(
            z.object({
              label: z.string().nonempty(),
              content: z.string().nonempty()
            })
          )
        })
      })
    }),
    blog: defineCollection({
      source: '3.blog.yml',
      type: 'page'
    }),
    posts: defineCollection({
      source: '3.blog/**/*',
      type: 'page',
      schema: z.object({
        image: z.object({ src: z.string().nonempty().editor({ input: 'media' }) }),
        authors: z.array(
          z.object({
            name: z.string().nonempty(),
            to: z.string().nonempty(),
            avatar: z.object({ src: z.string().nonempty().editor({ input: 'media' }) })
          })
        ),
        date: z.string(), // Safety string to bypass SQLite bug
        badge: z.object({ label: z.string().nonempty() })
      })
    }),
    changelog: defineCollection({
      source: '4.changelog.yml',
      type: 'page'
    }),
    versions: defineCollection({
      source: '4.changelog/*.md', // Explicitly targets only MD to prevent index crash
      type: 'page',
      schema: z.object({
        title: z.string(),
        description: z.string(),
        date: z.string(), // Safety string to bypass SQLite bug
        image: z.string().optional()
      })
    }),

    // ------------------------------------------
    // 2. PORTFOLIO COLLECTIONS
    // ------------------------------------------
    portfolio_index: defineCollection({
      type: 'page',
      source: 'portfolio/index.yml',
      schema: z.any() 
    }),
    portfolio_projects: defineCollection({
      type: 'data',
      source: 'portfolio/projects/*.yml',
      schema: z.any()
    }),
    portfolio_blog: defineCollection({
      type: 'page',
      source: 'portfolio/blog/*.md',
      schema: z.any()
    }),
    portfolio_pages: defineCollection({
      type: 'page',
      source: [
        { include: 'portfolio/projects.yml' },
        { include: 'portfolio/blog.yml' }
      ],
      schema: z.any()
    }),
    portfolio_speaking: defineCollection({
      type: 'page',
      source: 'portfolio/speaking.yml',
      schema: z.any()
    }),
    portfolio_about: defineCollection({
      type: 'page',
      source: 'portfolio/about.yml',
      schema: z.any()
    })
    
  }
})