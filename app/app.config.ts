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
      alt: 'Timothy Ibitoye — Project Manager, Systems Engineer, AI Systems Implementor & Software Engineer'
    },
    meetingLink: 'https://www.upwork.com/freelancers/~0126474bed9f28753e?mp_source=share',
    cvLink: 'https://timothyibitoye.cv/',
    email: 'timothyibit@gmail.com',
    companyEmail: 'tjtechnologiesltd@gmail.com',
    available: true
  },
  pageHero: {
    slots: {
      container: 'py-16 sm:py-20 lg:py-24',
      title: 'mx-auto max-w-xl text-pretty text-3xl sm:text-4xl lg:text-5xl',
      description: 'mt-2 text-md mx-auto max-w-2xl text-pretty sm:text-md text-muted'
    }
  },
  footer: {
    credits: `Timothy Ibitoye · T-J Technologies Limited · © ${new Date().getFullYear()}`,
    colorMode: false,
    links: [
      {
        'icon': 'i-simple-icons-linkedin',
        'to': 'https://www.linkedin.com/in/timothyibit/',
        'target': '_blank',
        'aria-label': 'Timothy Ibitoye on LinkedIn'
      },
      {
        'icon': 'i-simple-icons-github',
        'to': 'https://github.com/Timothyibit',
        'target': '_blank',
        'aria-label': 'Timothy Ibitoye on GitHub'
      },
      {
        'icon': 'i-simple-icons-upwork',
        'to': 'https://www.upwork.com/freelancers/~0126474bed9f28753e?mp_source=share',
        'target': '_blank',
        'aria-label': 'Timothy Ibitoye on Upwork'
      },
      {
        'icon': 'i-simple-icons-fiverr',
        'to': 'https://www.fiverr.com/timothyibit',
        'target': '_blank',
        'aria-label': 'Timothy Ibitoye on Fiverr'
      },
      {
        'icon': 'i-lucide-globe',
        'to': 'https://www.freelancer.com/u/timothyibit',
        'target': '_blank',
        'aria-label': 'Timothy Ibitoye on Freelancer'
      },
      {
        'icon': 'i-lucide-file-text',
        'to': 'https://timothyibitoye.cv/',
        'target': '_blank',
        'aria-label': 'Timothy Ibitoye Online CV'
      }
    ]
  }
})
