// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/image',
    '@nuxt/ui',
    '@nuxt/content',
    'motion-v/nuxt',
    '@vueuse/nuxt',
    'nuxt-og-image',
    '@comark/nuxt',   
    'nuxt-charts',   
    'nuxt-csurf',
    '@nuxtjs/mdc'
  ],

  devtools: {
    enabled: false
  },

  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    revalidateSecret: process.env.REVALIDATE_SECRET || '',
    internalApiBaseUrl: process.env.NUXT_INTERNAL_API_BASE_URL || '',
    snapshotMaxAgeSeconds: Number(process.env.NUXT_SNAPSHOT_MAX_AGE_SECONDS) || 900,
    public: {
      apiBaseUrl: process.env.NUXT_PUBLIC_API_BASE_URL || 'https://foul-broomstick-ww7pqjqx94j2gqvv-8000.app.github.dev/api'
    }
  },

  // content: {
  //   experimental: {
  //     sqliteConnector: 'native'
  //   }
  // },

  content: {
    database: {
      type: 'sqlite',
      filename: './.data/content-db.sqlite'
    }
  },

  routeRules: {
    '/docs': { redirect: '/docs/getting-started', prerender: false },
    '/pricing': { redirect: { to: '/solutions#engagements', statusCode: 301 } },
    '/insights': { redirect: { to: '/blog', statusCode: 301 } },
    '/help': { redirect: { to: '/docs', statusCode: 301 } },
    '/whats-new': { redirect: { to: '/changelog', statusCode: 301 } },
    '/support': { redirect: { to: '/chat', statusCode: 301 } },
    '/account': { redirect: { to: '/dashboard', statusCode: 302 } },
    '/account/orders': { redirect: { to: '/dashboard/orders', statusCode: 302 } },
    '/account/settings': { redirect: { to: '/dashboard/settings', statusCode: 302 } },
    '/account/support': { redirect: { to: '/chat', statusCode: 302 } },
    '/admin/**': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    '/dashboard/**': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    '/checkout': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    '/payment/**': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    '/login': { csurf: false, headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    '/signup': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    '/forgot-password': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    '/verify-email': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    '/api/revalidate': { csurf: false },
    '/__nuxt_content/**': { csurf: false },
    '/assets/**': {
      headers: {
        'cache-control': 'public, max-age=604800, stale-while-revalidate=86400'
      }
    }
  },



  compatibilityDate: '2024-07-11',

  nitro: {
    storage: {
      snapshot: {
        driver: 'fs',
        base: './.data/snapshots'
      }
    },
    prerender: {
      routes: [
        '/'
      ],
      crawlLinks: true
    }
  },


  vite: {
    optimizeDeps: {
      include: [
        'zod',
        'scule',
        'marked',
        'ai',
        '@ai-sdk/vue',
        '@internationalized/date',
        '@tanstack/vue-table',
        '@unovis/ts',
        '@unovis/vue',
        '@comark/vue',
        'striptags',
        'date-fns',
        '@vue/devtools-core',
        '@vue/devtools-kit',
        '@tiptap/vue-3',
        '@tiptap/starter-kit',
        'tiptap-markdown',
        'prosemirror-state',
        'prosemirror-transform',
        'prosemirror-model',
        'prosemirror-view'
      ]
    }
  },

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  },

  ogImage: {
    zeroRuntime: true
  }
})



