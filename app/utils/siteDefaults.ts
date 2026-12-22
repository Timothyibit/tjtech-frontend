import type { SitePayload } from '~/types/site'

export function createDefaultSiteContent(): SitePayload {
  return {
    brand: {
      name: 'T-J Technologies',
      registeredName: 'T-J Technologies Limited',
      registrationNumber: 'RC: 9232247',
      tagline: 'Built For You.',
      philosophy: 'Human Profit',
      founder: 'Timothy Ibitoye',
      mission: 'To empower people and businesses through digital solutions, practical education and reliable hardware.',
      vision: 'Building technological solutions for everyone.',
      philosophyDescription: 'Technology is valuable when it improves people\'s lives. We build and deliver tools, knowledge and support that help individuals and businesses achieve more.',
      email: 'tjtechnologiesltd@gmail.com',
      globalBadge: 'Serving Clients Worldwide'
    },
    navigation: {
      items: [
        { label: 'Products', to: '/products', matchPrefix: '/products' },
        { label: 'Solutions', to: '/pricing', matchPrefix: '/pricing' },
        { label: 'Our Work', to: '/portfolio/projects', matchPrefix: '/portfolio/projects' },
        { label: 'Insights', to: '/blog', matchPrefix: '/blog' },
        { label: 'Help Center', to: '/docs', matchPrefix: '/docs' },
        { label: 'What\'s New', to: '/changelog', matchPrefix: '/changelog' },
        { label: 'Support', to: '/chat', matchPrefix: '/chat' }
      ],
      signInLabel: 'Sign in',
      getStartedLabel: 'Get Started'
    },
    home: {
      title: 'Technology for [everyone.]{class="text-primary"}',
      description: 'Discover practical digital solutions, learn valuable skills and find the right tools to achieve more.',
      heroSubline: 'Built For You.',
      heroLinks: [
        {
          label: 'Explore Products',
          icon: 'i-lucide-arrow-right',
          trailing: true,
          to: '/products',
          size: 'xl',
          color: 'primary',
          variant: 'solid'
        },
        {
          label: 'Explore Solutions',
          icon: 'i-lucide-layers',
          size: 'xl',
          color: 'neutral',
          variant: 'subtle',
          to: '/pricing'
        }
      ],
      sections: [
        {
          id: 'find-what-you-need',
          title: 'Technology that fits your goals.',
          description: 'The right technology, the knowledge to use it and the support to move forward—connected across digital solutions, learning and hardware.',
          orientation: 'horizontal',
          reverse: false,
          features: [
            {
              name: 'Digital Products',
              description: 'Discover useful software, digital resources and tools designed for everyday work.',
              icon: 'i-lucide-package'
            },
            {
              name: 'Custom Solutions',
              description: 'Get software built around your business, your users and the way you work.',
              icon: 'i-lucide-code-xml'
            },
            {
              name: 'Learning & Training',
              description: 'Build practical skills through T-J Technologies\' own courses and structured digital resources.',
              icon: 'i-lucide-graduation-cap'
            },
            {
              name: 'Hardware (Planned)',
              description: 'Physical technology and equipment planned to complement your software and skills.',
              icon: 'i-lucide-cpu'
            }
          ]
        },
        {
          id: 'solutions-for-business',
          title: 'Build something that works better.',
          description: 'From your first concept to improving an existing system, we help you design and develop technology around real business needs.',
          orientation: 'horizontal',
          reverse: true,
          features: [
            {
              name: 'Software Development',
              description: 'Web, mobile and business applications tailored to your needs.',
              icon: 'i-lucide-laptop'
            },
            {
              name: 'AI & Automation',
              description: 'Intelligent assistants and workflows that help your team save time.',
              icon: 'i-lucide-sparkles'
            },
            {
              name: 'Product Design',
              description: 'Clear interfaces and digital experiences people can use with confidence.',
              icon: 'i-lucide-pen-tool'
            },
            {
              name: 'Cloud & Systems',
              description: 'Reliable infrastructure and connected systems designed for growth.',
              icon: 'i-lucide-cloud'
            }
          ]
        }
      ],
      features: {
        title: 'Designed around people.',
        description: 'More than technology. More possibilities. We put real human needs at the center of every product, guide and solution.',
        items: [
          {
            title: 'Practical by design',
            description: 'Solutions shaped by real needs, not unnecessary features.',
            icon: 'i-lucide-compass'
          },
          {
            title: 'Knowledge that empowers',
            description: 'Clear guidance helps people get more from technology.',
            icon: 'i-lucide-book-open'
          },
          {
            title: 'Dependable engineering',
            description: 'We prioritize usability, maintainability and responsible security.',
            icon: 'i-lucide-shield-check'
          },
          {
            title: 'Human support',
            description: 'Get help when you need it, from people who understand the problem.',
            icon: 'i-lucide-headphones'
          }
        ]
      },
      featuredWork: {
        headline: 'Selected Client Work',
        title: 'See what we\'ve built.',
        description: 'Real projects that bring thoughtful design and reliable engineering together.',
        ctaLabel: 'View Our Work',
        ctaTo: '/portfolio/projects',
        items: [
          {
            title: 'Edges Africa',
            tag: 'Client project · EdTech',
            description: 'Learning management platform enabling structured course delivery, multimedia lessons and instructor tools.',
            image: '/assets/aistudio/home_b993fb65.png',
            fit: 'cover',
            to: '/portfolio/projects'
          },
          {
            title: 'Big Dream Homes & Apartments',
            tag: 'Client project · PropTech',
            description: 'Real estate platform simplifying property discovery, filtering and operational inspection management.',
            image: '/assets/aistudio/bg3_0ed03a66.png',
            fit: 'cover',
            to: '/portfolio/projects'
          },
          {
            title: 'MDMI Devotionals',
            tag: 'Client project · Mobile',
            description: 'Offline-first mobile application making daily devotionals, audio narration and prayer journals easier to access.',
            image: '/assets/aistudio/mdmi_devotional_app_launch_e819ee99.jpg',
            fit: 'contain',
            to: '/portfolio/projects'
          },
          {
            title: 'TrendNarra',
            tag: 'Client project · Media & Publishing',
            description: 'Digital publishing platform crafted for editorial teams, storytellers and modern online readers.',
            image: '/assets/aistudio/tr_Home_Page_51287f3d.png',
            fit: 'cover',
            to: '/portfolio/projects'
          }
        ]
      },
      testimonials: {
        headline: 'Client Testimonials',
        title: 'From the people we\'ve worked with.',
        description: 'Hear from the clients and teams behind our selected projects.',
        items: [
          {
            quote: 'Timothy took our real estate operations from manual spreadsheets to an automated Next.js and MongoDB platform. Investors browse properties effortlessly and book inspections via WhatsApp in one click.',
            user: {
              name: 'Musa Raski',
              description: 'CEO, Big Dream Homes & Apartments Ltd',
              to: 'https://lnkd.in/emxVY_4G',
              avatar: {
                src: '/assets/portraits/review_portrait_david_1797611512989.jpg',
                alt: 'Musa Raski'
              }
            }
          },
          {
            quote: 'Timothy combined thoughtful product design with dependable backend engineering for Edges Africa. Both our student learning portal and instructor curriculum builder handle courses, quizzes, and assignments without friction.',
            user: {
              name: 'Sam I.',
              description: 'Curriculum & Product Lead, Edges Africa',
              avatar: {
                src: '/assets/portraits/review_portrait_edtech_1797611515170.jpg',
                alt: 'Sam I.'
              }
            }
          },
          {
            quote: 'MDMI Devotionals solved real connectivity and usability challenges for our congregation. Offline daily devotionals, a private prayer journal, multi-speed audio narration, and scheduled reminders in one reliable app have blessed members everywhere.',
            user: {
              name: 'Rev. David Tassa',
              description: 'Pastor, The Master\'s Discipleship Ministries Inc.',
              avatar: {
                src: '/assets/portraits/review_portrait_mdmi_1797611515254.jpg',
                alt: 'Rev. David Tassa'
              }
            }
          }
        ]
      },
      cta: {
        title: 'Let\'s make technology work for you.',
        description: 'Find the right product, discuss your project or get help choosing your next step.',
        links: [
          {
            label: 'Start a Project',
            to: '/pricing',
            icon: 'i-lucide-arrow-right',
            trailing: true,
            color: 'primary',
            variant: 'solid'
          },
          {
            label: 'Contact Us',
            to: '/chat',
            icon: 'i-lucide-headphones',
            color: 'neutral',
            variant: 'subtle'
          }
        ]
      }
    },
    pricing: {
      title: 'Clear pricing. Flexible ways to work.',
      description: 'Choose the right type of engagement for your requirements, from a focused consultation to a complete custom software project.',
      subline: 'Custom Project Proposals · Ongoing Technical Partnerships · Digital Products',
      tabs: [
        { label: 'Project Engagements', value: '0' },
        { label: 'Ongoing Partnerships', value: '1' }
      ],
      plans: [
        {
          title: 'Technical Advisory',
          subtitle: 'For teams seeking clarity first.',
          description: 'For teams that need clarity before making their next technology decision.',
          price: {
            month: 'Custom Quote',
            year: 'By Proposal'
          },
          billing_period: '',
          billing_cycle: '',
          button: {
            label: 'Request a Quote',
            to: '/chat',
            color: 'neutral',
            variant: 'subtle'
          },
          features: [
            'Agreed system or product assessment',
            'Clear technical recommendations',
            'Prioritized next-step roadmap',
            'Scope, risk and architecture review'
          ]
        },
        {
          title: 'Custom Development',
          subtitle: 'For businesses launching or improving a product.',
          description: 'Scope may include product design, full-stack development, integrations and deployment.',
          price: {
            month: 'Custom Quote',
            year: 'Milestone-Based'
          },
          billing_period: '',
          billing_cycle: '',
          highlight: true,
          scale: true,
          button: {
            label: 'Discuss Your Project',
            to: '/chat',
            color: 'primary',
            variant: 'solid'
          },
          features: [
            'Digital product design (UI/UX)',
            'Full-stack web and mobile development',
            'AI-powered assistants & practical automation',
            'Database, API and payment integrations',
            'Cloud deployment and handover documentation'
          ]
        },
        {
          title: 'Ongoing Technical Partnership',
          subtitle: 'For teams needing continuous support.',
          description: 'For teams that need continuous engineering, maintenance or technical guidance.',
          price: {
            month: 'Custom Quote',
            year: 'Tailored Retainer'
          },
          billing_period: '',
          billing_cycle: '',
          button: {
            label: 'Discuss a Retainer',
            to: 'mailto:tjtechnologiesltd@gmail.com',
            color: 'neutral',
            variant: 'subtle'
          },
          features: [
            'Agreed engineering & maintenance capacity',
            'Performance and security improvements',
            'Iterative feature delivery',
            'Technical guidance and support arrangements'
          ]
        }
      ],
      pricingNote: 'Every proposal specifies currency, deliverables, milestones, billing interval and support terms before work begins. Marketplace freelance packages are separate from company engagements.',
      retainer: {
        title: 'From idea to working solution.',
        description: 'Discover → Plan & design → Build & test → Launch & support.',
        button: {
          label: 'Request a Quote',
          to: '/chat',
          color: 'primary',
          variant: 'outline'
        }
      },
      freelance: {
        title: 'Independent Marketplace Profiles',
        description: 'Looking for a smaller, scoped engagement directly with Timothy Ibitoye? Selected freelance packages are managed separately on Upwork and Fiverr.',
        note: 'Actual package pricing, deliverables and timelines are defined on each marketplace.',
        items: [
          { service: 'Full-Stack Web Applications', startingPrice: 'Via Upwork / Fiverr' },
          { service: 'Product Design & Frontend Development', startingPrice: 'Via Upwork / Fiverr' },
          { service: 'AI Assistants & Automation Workflows', startingPrice: 'Via Upwork / Fiverr' }
        ]
      },
      logos: {
        title: 'Technologies & Standards We Work With',
        icons: [
          'i-simple-icons-nuxt',
          'i-simple-icons-laravel',
          'i-simple-icons-typescript',
          'i-simple-icons-postgresql',
          'i-simple-icons-figma',
          'i-lucide-shield-check'
        ]
      },
      faq: {
        title: 'Frequently Asked Questions',
        description: 'Clear answers about project engagements, ownership and working with T-J Technologies.',
        items: [
          {
            category: 'pricing',
            label: 'What determines the cost of a project?',
            content: 'Scope, complexity, integrations, timeline and the support required. We provide a proposal based on your needs before work begins.'
          },
          {
            category: 'pricing',
            label: 'How long does development take?',
            content: 'It depends on project requirements. We agree on a schedule and milestones as part of the proposal.'
          },
          {
            category: 'pricing',
            label: 'Can I pay by milestones?',
            content: 'Milestone-based payment arrangements may be agreed in your project proposal.'
          },
          {
            category: 'pricing',
            label: 'Will I receive the source code?',
            content: 'Ownership and source code delivery are defined in your agreement, including any third-party licensing terms.'
          },
          {
            category: 'pricing',
            label: 'Do you offer maintenance after launch?',
            content: 'Maintenance and ongoing development can be arranged as part of a project or separate engagement.'
          },
          {
            category: 'general',
            label: 'How do I get a quote?',
            content: 'Share your project requirements with our team and we\'ll recommend the right engagement model and proposal.'
          }
        ]
      }
    },
    footer: {
      tagline: 'T-J Technologies — Built For You.',
      description: 'Practical digital solutions, knowledge and tools that help people achieve more.',
      portfolioLinkLabel: 'Founder Portfolio',
      columns: [
        {
          label: 'Products & Learning',
          children: [
            { label: 'Software', to: '/products' },
            { label: 'Digital Resources', to: '/products' },
            { label: 'Courses & Learning', to: '/products' },
            { label: 'Hardware (Planned)', to: '/products' }
          ]
        },
        {
          label: 'Solutions',
          children: [
            { label: 'Software Development', to: '/pricing' },
            { label: 'AI & Automation', to: '/pricing' },
            { label: 'Product Design', to: '/pricing' },
            { label: 'Cloud & Systems', to: '/pricing' },
            { label: 'Technical Consulting', to: '/chat' }
          ]
        },
        {
          label: 'Resources',
          children: [
            { label: 'Help Center', to: '/docs' },
            { label: 'Insights', to: '/blog' },
            { label: 'What\'s New', to: '/changelog' },
            { label: 'Support', to: '/chat' }
          ]
        },
        {
          label: 'Company',
          children: [
            { label: 'About Us', to: '/portfolio/about' },
            { label: 'Our Work', to: '/portfolio/projects' },
            { label: 'Our Founder', to: '/portfolio' },
            { label: 'Contact', to: '/chat' }
          ]
        }
      ],
      newsletter: {
        heading: 'Practical ideas, straight to your inbox.',
        description: 'Get useful tips, product updates and news from T-J Technologies.',
        placeholder: 'Email address',
        buttonLabel: 'Subscribe',
        successMessage: 'You\'re subscribed. Thanks for joining us.',
        existingMessage: 'You\'re already subscribed.',
        invalidMessage: 'Please enter a valid email address.'
      },
      legalLine: 'T-J Technologies Limited · Built For You · Serving Clients Worldwide · RC: 9232247',
      legalLinks: [
        { label: 'Privacy Policy', to: '/privacy' },
        { label: 'Terms of Service', to: '/terms' }
      ],
      socials: [
        { icon: 'i-lucide-briefcase', to: '/portfolio', ariaLabel: 'Timothy Ibitoye Portfolio' },
        { icon: 'i-simple-icons-linkedin', to: 'https://www.linkedin.com/in/timothyibit/', target: '_blank', ariaLabel: 'Timothy Ibitoye on LinkedIn' },
        { icon: 'i-simple-icons-x', to: 'https://x.com/TJ_Technologies', target: '_blank', ariaLabel: 'T-J Technologies on X' },
        { icon: 'i-simple-icons-instagram', to: 'https://www.instagram.com/tj.technologies', target: '_blank', ariaLabel: 'T-J Technologies on Instagram' },
        { icon: 'i-simple-icons-upwork', to: 'https://www.upwork.com/freelancers/~0126474bed9f28753e?mp_source=share', target: '_blank', ariaLabel: 'Timothy Ibitoye on Upwork' },
        { icon: 'i-simple-icons-fiverr', to: 'https://www.fiverr.com/timothyibit', target: '_blank', ariaLabel: 'Timothy Ibitoye on Fiverr' },
        { icon: 'i-simple-icons-github', to: 'https://github.com/Timothyibit', target: '_blank', ariaLabel: 'Timothy Ibitoye on GitHub' }
      ]
    },
    support: {
      brandLabel: 'T-J Technologies Support',
      badgeLabel: 'Customer Support',
      description: 'Find answers, get help with your purchases or contact our support team.',
      assistantName: 'T-J Support Assistant',
      assistantIntro: 'Hello! I\'m the T-J Support Assistant. I can help you find information about our products, services and help articles. For account-specific questions or issues I can\'t resolve, I can direct you to our support team.',
      promptPlaceholder: 'Ask a question...',
      humanSupportLabel: 'Contact Support',
      newConversationLabel: 'New Request',
      searchPlaceholder: 'Search help articles',
      privacyNotice: 'Never share passwords, payment PINs or verification codes.',
      fallbackMessage: 'I couldn\'t find a reliable answer. You can contact our support team for help.',
      messageSentNotice: 'Your request has been received. Track updates in My Support.',
      quickTopics: [
        { label: 'Order & payment help', icon: 'i-lucide-receipt', action: 'chat' },
        { label: 'Downloads', icon: 'i-lucide-download', action: 'chat' },
        { label: 'Courses', icon: 'i-lucide-graduation-cap', action: 'chat' },
        { label: 'Technical issues', icon: 'i-lucide-wrench', action: 'chat' },
        { label: 'Account access', icon: 'i-lucide-shield-check', action: 'chat' },
        { label: 'Contact support', icon: 'i-lucide-mail', action: 'message' }
      ]
    },
    store: {
      searchPlaceholder: 'Search products',
      emptySearch: 'No products found. Try a different search or clear your filters.',
      emptyCart: 'Your cart is empty. Browse products to find something you need.',
      continueShopping: 'Continue Shopping',
      addedToCart: 'Added to your cart.',
      checkoutTitle: 'Checkout',
      paymentPending: 'We\'re confirming your payment. Please wait.',
      paymentSuccess: 'Payment successful. Thank you for your purchase.',
      paymentFailed: 'We couldn\'t complete your payment. Please try again or choose another available method.',
      digitalDeliveryReady: 'Your purchase is ready. Access your files from My Downloads.',
      orderHistoryLabel: 'My Orders',
      downloadsLabel: 'My Downloads',
      outOfStockLabel: 'Unavailable',
      reviewsLabel: 'Customer Reviews',
      noReviewsLabel: 'No reviews yet.',
      downloadButton: 'Download',
      courseAccessButton: 'Start Learning'
    },
    changelog: {
      title: 'What\'s New',
      description: 'See what we\'re improving. Product releases, platform updates and company milestones.',
      categories: ['All', 'Product Updates', 'Improvements', 'Security', 'Company News'],
      releases: [
        {
          date: '2026-03-10',
          displayDate: 'March 2026',
          badge: 'Improvement',
          title: 'A simpler way to access your digital purchases',
          description: 'Customers can locate and download their eligible digital products directly from My Downloads inside their account dashboard.',
          body: 'Protected access links keep purchased files restricted to the account owner while keeping re-downloads straightforward.'
        },
        {
          date: '2026-02-20',
          displayDate: 'February 2026',
          badge: 'Product Updates',
          title: 'A clearer support experience',
          description: 'Our Support portal and Help Center bring guides, the T-J Support Assistant and direct support requests together in one workspace.',
          body: 'Visitors can search help articles first or reach our support team directly without leaving their conversation thread.'
        },
        {
          date: '2026-01-20',
          displayDate: 'January 2026',
          badge: 'Company News',
          title: 'Building T-J Technologies Limited',
          description: 'We launched the unified T-J Technologies platform connecting digital products, client solutions and customer support.',
          body: 'Built For You — structured around practical digital solutions, upcoming learning resources and long-term hardware goals.'
        }
      ]
    },
    blog: {
      title: 'Insights',
      description: 'Ideas you can put to work. Practical guidance on technology, digital skills, product design and building better systems.',
      categories: [
        'All',
        'Technology',
        'AI & Automation',
        'Design & UX',
        'Business',
        'Learning & Skills',
        'Building T-J'
      ]
    },
    helpCenter: {
      title: 'Help Center',
      description: 'Find answers. Keep moving. Everything you need to get started, use your purchases and manage your T-J Technologies account.',
      searchPlaceholder: 'Search guides and answers',
      categories: [
        { title: 'Getting Started', description: 'Accounts and platform overview.', icon: 'i-lucide-rocket', to: '/docs/getting-started' },
        { title: 'Orders & Payments', description: 'Payments, receipts and order status.', icon: 'i-lucide-credit-card', to: '/docs/getting-started' },
        { title: 'Digital Products', description: 'Downloads and software access.', icon: 'i-lucide-download', to: '/docs/getting-started' },
        { title: 'Learning', description: 'Course access, navigation and progress.', icon: 'i-lucide-graduation-cap', to: '/docs/getting-started' },
        { title: 'Account & Security', description: 'Passwords, verification and settings.', icon: 'i-lucide-shield-check', to: '/docs/getting-started' },
        { title: 'Contact Support', description: 'Technical assistance and support requests.', icon: 'i-lucide-headphones', to: '/chat' }
      ]
    },
    uxCopy: {
      auth: {
        signInHeading: 'Welcome back.',
        signInDescription: 'Sign in to access your purchases, learning and support.',
        registerHeading: 'Create your account.',
        registerDescription: 'Manage your products and learning in one place.',
        invalidCredentials: 'We couldn\'t sign you in with those details. Check them and try again.',
        sessionExpired: 'Your session has expired. Sign in again to continue.',
        signOutLabel: 'Sign Out'
      },
      dashboard: {
        description: 'Manage your orders, digital products, courses and support.',
        ordersLabel: 'My Orders',
        downloadsLabel: 'My Downloads',
        billingLabel: 'Billing & Payments',
        securityLabel: 'Password & Security',
        profileLabel: 'Profile',
        supportLabel: 'Support',
        noOrders: 'You haven\'t placed an order yet.',
        noDownloads: 'Your purchased files will appear here.',
        saveButton: 'Save Changes',
        savedConfirmation: 'Your changes have been saved.'
      },
      errors: {
        notFound: 'Page not found. We couldn\'t find the page you\'re looking for.',
        notFoundAction: 'Back to Home',
        serverError: 'Something went wrong. Please try again.',
        serverErrorAction: 'Try Again',
        offline: 'You\'re offline. Check your connection and try again.',
        offlineAction: 'Retry Connection',
        restricted: 'You don\'t have access to this page.',
        restrictedAction: 'Back to Dashboard'
      }
    },
    seo: {
      home: {
        title: 'T-J Technologies - Technology for Everyone',
        description: 'T-J Technologies builds practical digital solutions and helps people grow through knowledge, software and technology tools.'
      },
      solutions: {
        title: 'Software & Technology Solutions - T-J Technologies',
        description: 'Discover custom software, AI automation, digital product design, systems engineering and technical consulting.'
      },
      products: {
        title: 'Digital Products & Software - T-J Technologies',
        description: 'Explore software and digital resources designed to make everyday work simpler.'
      },
      pricing: {
        title: 'Project Pricing & Engagements - T-J Technologies',
        description: 'Explore project-based services and ongoing technical engagements tailored to your needs.'
      },
      support: {
        title: 'Customer Support - T-J Technologies',
        description: 'Get assistance with digital products, learning, orders and account access.'
      },
      helpCenter: {
        title: 'Help Center - T-J Technologies',
        description: 'Find practical guides about your T-J Technologies account, purchases and courses.'
      },
      insights: {
        title: 'Technology Insights - T-J Technologies',
        description: 'Read practical perspectives on technology, design, business, learning and innovation.'
      },
      whatsNew: {
        title: 'Product Updates - T-J Technologies',
        description: 'Explore confirmed product releases, improvements and company news.'
      },
      about: {
        title: 'About T-J Technologies - Built For You',
        description: 'Learn about T-J Technologies, the Human Profit philosophy and our vision of technology for everyone.'
      },
      portfolio: {
        title: 'Timothy Ibitoye - Founder & Software Engineer',
        description: 'Meet Timothy Ibitoye, Founder of T-J Technologies and software engineer building human-centered digital products.'
      },
      projects: {
        title: 'Selected Projects - Timothy Ibitoye',
        description: 'Explore Timothy Ibitoye\'s software projects and engineering case studies.'
      },
      speaking: {
        title: 'Speaking & Technical Workshops - Timothy Ibitoye',
        description: 'Explore Timothy Ibitoye\'s technical talks, mentorship and workshop topics.'
      }
    }
  }
}
