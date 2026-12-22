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
    '/__nuxt_content/**': { csurf: false },
    '/login': { csurf: false },
    '/assets/**': {
      headers: {
        'cache-control': 'public, max-age=604800, stale-while-revalidate=86400'
      }
    }
  },



  compatibilityDate: '2024-07-11',

  nitro: {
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



