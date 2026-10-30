export default defineAppConfig({
  ui: {
    colors: {
      primary: 'blue',
      neutral: 'slate'
    }
  },
  global: {
    picture: {
      dark: '/assets/aistudio/timothy_photo_66d453d4.jpg',
      light: '/assets/aistudio/timothy_photo_66d453d4.jpg',
      alt: 'Timothy Ibitoye - Founder & Managing Director, T-J Technologies Limited'
    },
    meetingLink: 'https://www.upwork.com/freelancers/~0126474bed9f28753e?mp_source=share',
    email: 'tjtechnologiesltd@gmail.com',
    available: true
  },
  // ui: {
  //   colors: {
  //     primary: 'blue',
  //     neutral: 'neutral'
  //   },
  pageHero: {
      slots: {
        container: 'py-18 sm:py-24 lg:py-32',
        title: 'mx-auto max-w-xl text-pretty text-3xl sm:text-4xl lg:text-5xl',
        description: 'mt-2 text-md mx-auto max-w-2xl text-pretty sm:text-md text-muted'
      }
  },
  
  footer: {
    credits: `Built with Nuxt UI • © ${new Date().getFullYear()}`,
    colorMode: false,
    links: [{
      'icon': 'i-simple-icons-discord',
      'to': 'https://go.nuxt.com/discord',
      'target': '_blank',
      'aria-label': 'Nuxt on Discord'
    }, {
      'icon': 'i-simple-icons-x',
      'to': 'https://go.nuxt.com/x',
      'target': '_blank',
      'aria-label': 'Nuxt on X'
    }, {
      'icon': 'i-simple-icons-github',
      'to': 'https://github.com/nuxt/ui',
      'target': '_blank',
      'aria-label': 'Nuxt UI on GitHub'
    }]
  }
})
