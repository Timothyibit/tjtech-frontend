import { defineCollection, z } from '@nuxt/content'

const createBaseSchema = () => z.object({
  title: z.string(),
  description: z.string()
})

const createButtonSchema = () => z.object({
  label: z.string(),
  icon: z.string().optional(),
  to: z.string().optional(),
  color: z.enum(['primary', 'neutral', 'success', 'warning', 'error', 'info']).optional(),
  size: z.enum(['xs', 'sm', 'md', 'lg', 'xl']).optional(),
  variant: z.enum(['solid', 'outline', 'subtle', 'soft', 'ghost', 'link']).optional(),
  target: z.enum(['_blank', '_self']).optional()
})

const createImageSchema = () => z.object({
  src: z.string().editor({ input: 'media' }),
  alt: z.string()
})

const createAuthorSchema = () => z.object({
  name: z.string(),
  description: z.string().optional(),
  username: z.string().optional(),
  twitter: z.string().optional(),
  to: z.string().optional(),
  avatar: createImageSchema().optional()
})

const createTestimonialSchema = () => z.object({
  quote: z.string(),
  author: createAuthorSchema()
})

export const portfolioCollections = {
  portfolio_index: defineCollection({
    type: 'page',
    source: 'portfolio/index.yml',
    schema: z.any()
  }),
  portfolio_projects: defineCollection({
    type: 'data',
    source: 'portfolio/projects/*.yml',
    schema: z.object({
      title: z.string().nonempty(),
      description: z.string().nonempty(),
      image: z.string().nonempty().editor({ input: 'media' }),
      url: z.string().nonempty(),
      tags: z.array(z.string()),
      date: z.date()
    })
  }),
  portfolio_blog: defineCollection({
    type: 'page',
    source: 'portfolio/blog/*.md',
    schema: z.object({
      minRead: z.number(),
      date: z.date(),
      image: z.string().nonempty().editor({ input: 'media' }),
      author: createAuthorSchema()
    })
  }),
  portfolio_pages: defineCollection({
    type: 'page',
    source: [
      { include: 'portfolio/projects.yml' },
      { include: 'portfolio/blog.yml' }
    ],
    schema: z.object({
      links: z.array(createButtonSchema())
    })
  }),
  portfolio_speaking: defineCollection({
    type: 'page',
    source: 'portfolio/speaking.yml',
    schema: z.object({
      links: z.array(createButtonSchema()),
      events: z.array(z.object({
        category: z.enum(['Live talk', 'Podcast', 'Conference']),
        title: z.string(),
        date: z.date(),
        location: z.string(),
        url: z.string().optional()
      }))
    })
  }),
  portfolio_about: defineCollection({
    type: 'page',
    source: 'portfolio/about.yml',
    schema: z.object({
      content: z.object({}),
      images: z.array(createImageSchema())
    })
  })
}