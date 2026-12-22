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
        {
          label: 'Products',
          to: '/products',
          matchPrefix: '/products',
          children: [
            {
              label: 'Browse All Products',
              to: '/products',
              description: 'Software and digital resources designed for everyday work.',
              icon: 'i-lucide-layout-grid'
            },
            {
              label: 'Software',
              to: '/products?type=software',
              description: 'Ready-made tools and business applications.',
              icon: 'i-lucide-laptop'
            },
            {
              label: 'Digital Resources',
              to: '/products?type=digital',
              description: 'Templates, toolkits and downloadable resources.',
              icon: 'i-lucide-file-code-2'
            }
          ]
        },
        {
          label: 'Solutions',
          to: '/solutions',
          matchPrefix: '/solutions',
          children: [
            {
              label: 'All Solutions',
              to: '/solutions',
              description: 'Custom software and professional technology services.',
              icon: 'i-lucide-layers'
            },
            {
              label: 'Software Development',
              to: '/solutions#software-development',
              description: 'Web, mobile, SaaS and API-driven applications.',
              icon: 'i-lucide-code-xml'
            },
            {
              label: 'AI & Automation',
              to: '/solutions#ai-automation',
              description: 'Knowledge-based assistants, RAG and smart workflows.',
              icon: 'i-lucide-sparkles'
            },
            {
              label: 'Product Design (UI/UX)',
              to: '/solutions#product-design',
              description: 'Accessible interfaces, prototypes and design systems.',
              icon: 'i-lucide-pen-tool'
            },
            {
              label: 'Cloud & Systems',
              to: '/solutions#cloud-systems',
              description: 'Reliable infrastructure, databases and offline-first apps.',
              icon: 'i-lucide-cloud'
            },
            {
              label: 'Security & Identity',
              to: '/solutions#security-identity',
              description: 'Authentication, permissions and privacy-conscious design.',
              icon: 'i-lucide-shield-check'
            },
            {
              label: 'Technical Consulting',
              to: '/solutions#consulting',
              description: 'Requirements, architecture and delivery planning.',
              icon: 'i-lucide-compass'
            },
            {
              label: 'Discuss Your Project',
              to: '/solutions#enquiry',
              description: 'Share your goals and request a tailored proposal.',
              icon: 'i-lucide-send'
            }
          ]
        },
        {
          label: 'Learn',
          to: '/learn',
          matchPrefix: '/learn'
        },
        {
          label: 'Company',
          to: '/about',
          matchPrefix: '/about',
          children: [
            {
              label: 'About Us',
              to: '/about',
              description: 'Our vision, mission and the Human Profit philosophy.',
              icon: 'i-lucide-building-2'
            },
            {
              label: 'Our Work',
              to: '/work',
              description: 'Client projects, case studies and T-J products.',
              icon: 'i-lucide-briefcase'
            },
            {
              label: 'Our Founder',
              to: '/portfolio',
              description: 'Meet Timothy Ibitoye, Founder & Software Engineer.',
              icon: 'i-lucide-user'
            },
            {
              label: 'Contact Us',
              to: '/contact',
              description: 'Project enquiries, product questions and general contact.',
              icon: 'i-lucide-mail'
            }
          ]
        },
        {
          label: 'Resources',
          to: '/docs',
          matchPrefix: '/docs',
          children: [
            {
              label: 'Insights',
              to: '/blog',
              description: 'Practical perspectives on technology, design and AI.',
              icon: 'i-lucide-newspaper'
            },
            {
              label: 'Help Center',
              to: '/docs',
              description: 'Guides for accounts, orders, downloads and support.',
              icon: 'i-lucide-book-open'
            },
            {
              label: 'What\'s New',
              to: '/changelog',
              description: 'Product updates, improvements and milestones.',
              icon: 'i-lucide-rocket'
            }
          ]
        }
      ],
      supportLabel: 'Get Support',
      supportTo: '/chat',
      signInLabel: 'Sign in',
      accountLabel: 'My Account',
      getStartedLabel: 'Get Started'
    },
    home: {
      title: 'Technology for [everyone.]{class="text-primary"}',
      description: 'Discover software and digital resources designed to simplify work, build skills and help your business grow.',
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
          to: '/solutions'
        }
      ],
      intentHeading: 'What would you like to do?',
      intentItems: [
        {
          eyebrow: 'Products',
          title: 'Find the right tools.',
          description: 'Explore software and digital resources built for everyday needs.',
          ctaLabel: 'Browse Products',
          to: '/products',
          icon: 'i-lucide-package'
        },
        {
          eyebrow: 'Solutions',
          title: 'Build something better.',
          description: 'Get custom technology solutions designed around your goals.',
          ctaLabel: 'Explore Solutions',
          to: '/solutions',
          icon: 'i-lucide-code-xml'
        },
        {
          eyebrow: 'Learn',
          title: 'Learn something new.',
          description: 'Practical learning resources are on the way. Join the list for updates.',
          ctaLabel: 'Get Learning Updates',
          to: '/learn',
          icon: 'i-lucide-graduation-cap'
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
              description: 'Build practical skills through T-J Technologies\' upcoming courses and structured resources.',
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
        ctaTo: '/work',
        items: [
          {
            title: 'Edges Africa',
            tag: 'Client project · EdTech',
            description: 'Learning management platform enabling structured course delivery, multimedia lessons and instructor tools.',
            image: '/assets/aistudio/home_b993fb65.png',
            fit: 'cover',
            to: '/work/edges-africa'
          },
          {
            title: 'Big Dream Homes & Apartments',
            tag: 'Client project · PropTech',
            description: 'Real estate platform simplifying property discovery, filtering and operational inspection management.',
            image: '/assets/aistudio/bg3_0ed03a66.png',
            fit: 'cover',
            to: '/work/proptech-solutions'
          },
          {
            title: 'MDMI Devotionals',
            tag: 'Client project · Mobile',
            description: 'Offline-first mobile application making daily devotionals, audio narration and prayer journals easier to access.',
            image: '/assets/aistudio/mdmi_devotional_app_launch_e819ee99.jpg',
            fit: 'contain',
            to: '/work/mdmi-devotionals'
          },
          {
            title: 'TrendNarra',
            tag: 'Client project · Media & Publishing',
            description: 'Digital publishing platform crafted for editorial teams, storytellers and modern online readers.',
            image: '/assets/aistudio/tr_Home_Page_51287f3d.png',
            fit: 'cover',
            to: '/work/trendnarra'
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
            to: '/solutions#enquiry',
            icon: 'i-lucide-arrow-right',
            trailing: true,
            color: 'primary',
            variant: 'solid'
          },
          {
            label: 'Contact Us',
            to: '/contact',
            icon: 'i-lucide-mail',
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
          price: { month: 'Custom Quote', year: 'By Proposal' },
          billing_period: '',
          billing_cycle: '',
          button: { label: 'Request a Quote', to: '/solutions#enquiry', color: 'neutral', variant: 'subtle' },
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
          price: { month: 'Custom Quote', year: 'Milestone-Based' },
          billing_period: '',
          billing_cycle: '',
          highlight: true,
          scale: true,
          button: { label: 'Discuss Your Project', to: '/solutions#enquiry', color: 'primary', variant: 'solid' },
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
          price: { month: 'Custom Quote', year: 'Tailored Retainer' },
          billing_period: '',
          billing_cycle: '',
          button: { label: 'Discuss a Retainer', to: '/solutions#enquiry', color: 'neutral', variant: 'subtle' },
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
        button: { label: 'Request a Quote', to: '/solutions#enquiry', color: 'primary', variant: 'outline' }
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
          { category: 'pricing', label: 'What determines the cost of a project?', content: 'Scope, complexity, integrations, timeline and the support required. We provide a proposal based on your needs before work begins.' },
          { category: 'pricing', label: 'How long does development take?', content: 'It depends on project requirements. We agree on a schedule and milestones as part of the proposal.' },
          { category: 'pricing', label: 'Can I pay by milestones?', content: 'Milestone-based payment arrangements may be agreed in your project proposal.' },
          { category: 'pricing', label: 'Will I receive the source code?', content: 'Ownership and source code delivery are defined in your agreement, including any third-party licensing terms.' },
          { category: 'pricing', label: 'Do you offer maintenance after launch?', content: 'Maintenance and ongoing development can be arranged as part of a project or separate engagement.' },
          { category: 'general', label: 'How do I get a quote?', content: 'Share your project requirements using our enquiry form and we\'ll recommend the right engagement model and proposal.' }
        ]
      }
    },
    solutions: {
      headline: 'Solutions',
      title: 'Technology built around your business.',
      description: 'We design and develop digital solutions that simplify operations, improve user experiences and help you grow with confidence.',
      primaryCta: { label: 'Discuss Your Project', to: '#enquiry', color: 'primary', variant: 'solid', icon: 'i-lucide-arrow-right', trailing: true },
      secondaryCta: { label: 'View Our Work', to: '/work', color: 'neutral', variant: 'subtle', icon: 'i-lucide-briefcase' },
      servicesTitle: 'Capabilities built for real outcomes.',
      servicesDescription: 'From first requirements to production systems and ongoing improvement, choose the expertise your project needs.',
      services: [
        {
          id: 'software-development',
          title: 'Custom Software Development',
          description: 'Turn an idea or complex business process into reliable software built for the people who use it.',
          icon: 'i-lucide-code-xml',
          bullets: [
            'Web and mobile applications',
            'SaaS platforms and business systems',
            'Customer and administrative portals',
            'E-commerce and payment integrations',
            'APIs and database-driven applications'
          ],
          buttonLabel: 'Discuss Software Development',
          topicValue: 'Custom Software Development'
        },
        {
          id: 'ai-automation',
          title: 'AI & Intelligent Automation',
          description: 'Use artificial intelligence where it makes a practical difference. We help you identify repetitive work, improve information access and build assistants around approved knowledge sources.',
          icon: 'i-lucide-sparkles',
          bullets: [
            'Knowledge-based AI assistants and retrieval-augmented generation (RAG)',
            'Intelligent search and document workflows',
            'Customer support automation',
            'Integration with existing digital products'
          ],
          buttonLabel: 'Discuss AI Solutions',
          topicValue: 'AI & Intelligent Automation'
        },
        {
          id: 'product-design',
          title: 'Digital Product Design (UI/UX)',
          description: 'Create interfaces that help people understand what to do and achieve their goals with less effort.',
          icon: 'i-lucide-pen-tool',
          bullets: [
            'Interface and experience design',
            'Wireframes and interactive prototypes',
            'Responsive design and reusable design systems',
            'Usability reviews and improvements'
          ],
          buttonLabel: 'Discuss Product Design',
          topicValue: 'Digital Product Design (UI/UX)'
        },
        {
          id: 'cloud-systems',
          title: 'Systems & Cloud Engineering',
          description: 'Build and improve the foundations that keep your applications dependable and ready to evolve.',
          icon: 'i-lucide-cloud',
          bullets: [
            'Systems architecture and integration',
            'Cloud deployment and infrastructure planning',
            'Database design and performance optimization',
            'Offline-first experiences and reliable APIs'
          ],
          buttonLabel: 'Discuss Systems Engineering',
          topicValue: 'Systems & Cloud Engineering'
        },
        {
          id: 'security-identity',
          title: 'Security & Identity',
          description: 'Integrate appropriate security controls into your software and protect access to sensitive information.',
          icon: 'i-lucide-shield-check',
          bullets: [
            'Authentication and account security',
            'Role-based permissions and identity management',
            'Application security improvements',
            'Privacy-conscious architecture'
          ],
          buttonLabel: 'Discuss Application Security',
          topicValue: 'Security & Identity'
        },
        {
          id: 'consulting',
          title: 'Technical Project Management & Consulting',
          description: 'Make the next technology decision with clarity. We help define requirements, prioritize delivery and coordinate development around achievable outcomes.',
          icon: 'i-lucide-compass',
          bullets: [
            'Requirements and scope definition',
            'Technical strategy and product roadmaps',
            'Agile delivery and stakeholder coordination',
            'Technical assessments and recommendations'
          ],
          buttonLabel: 'Book a Consultation',
          topicValue: 'Technical Consulting'
        }
      ],
      process: {
        headline: 'Our Process',
        title: 'From idea to working solution.',
        description: 'A clear four-step workflow designed to keep scope, design and delivery aligned from day one.',
        steps: [
          { step: '01', title: 'Discover', description: 'Understand your goals, users and current challenges.' },
          { step: '02', title: 'Plan & design', description: 'Agree on requirements, scope and the user experience.' },
          { step: '03', title: 'Build & test', description: 'Develop and validate the solution against agreed needs.' },
          { step: '04', title: 'Launch & support', description: 'Deploy, hand over and provide the agreed support.' }
        ]
      },
      industries: {
        headline: 'Industries',
        title: 'Solutions for different ways of working.',
        description: 'Explore selected case studies delivered across industries worldwide.',
        items: [
          {
            name: 'Education & Training',
            description: 'Course delivery, assessment workflows and instructor tooling for education providers.',
            icon: 'i-lucide-graduation-cap',
            projectSlug: 'edges-africa',
            projectLabel: 'Edges Africa (Client project)'
          },
          {
            name: 'Real Estate',
            description: 'Searchable property platforms, listing management and streamlined inspection bookings.',
            icon: 'i-lucide-building-2',
            projectSlug: 'proptech-solutions',
            projectLabel: 'Big Dream Homes & Apartments'
          },
          {
            name: 'Communities & Organizations',
            description: 'Offline-first mobile apps and accessible digital resources for distributed communities.',
            icon: 'i-lucide-smartphone',
            projectSlug: 'mdmi-devotionals',
            projectLabel: 'MDMI Devotionals'
          },
          {
            name: 'Media & Publishing',
            description: 'Editorial workspaces, article discovery and calm reading experiences.',
            icon: 'i-lucide-newspaper',
            projectSlug: 'trendnarra',
            projectLabel: 'TrendNarra'
          },
          {
            name: 'Business & Commerce',
            description: 'Storefronts, order workflows, customer accounts and support portals.',
            icon: 'i-lucide-shopping-bag',
            projectSlug: 'tjtech-cloud-platform',
            projectLabel: 'T-J Technologies Platform'
          }
        ]
      },
      engagements: {
        headline: 'Engagement & Pricing',
        title: 'Clear pricing. Flexible ways to work.',
        description: 'Choose the right type of engagement for your requirements, from a focused consultation to a complete custom software project.',
        note: 'Custom projects are scoped and quoted based on requirements—not fixed shopping-cart checkout. Every proposal specifies currency, deliverables, milestones, billing interval and support terms before work begins.',
        items: [
          {
            title: 'Technical Advisory',
            description: 'For teams that need clarity before making their next technology decision.',
            inclusions: [
              'Agreed system or product assessment',
              'Clear technical recommendations',
              'Prioritized next-step plan'
            ],
            ctaLabel: 'Request a Quote',
            topicValue: 'Technical Advisory'
          },
          {
            title: 'Custom Development',
            description: 'For businesses launching or improving a digital product.',
            inclusions: [
              'Digital product design (UI/UX)',
              'Full-stack web and mobile development',
              'Integrations, APIs and cloud deployment',
              'Milestone-based delivery and handover'
            ],
            ctaLabel: 'Discuss Your Project',
            topicValue: 'Custom Software Development',
            highlight: true
          },
          {
            title: 'Ongoing Technical Partnership',
            description: 'For teams that need continuous engineering, maintenance or technical guidance.',
            inclusions: [
              'Agreed responsibilities and scope',
              'Availability and support arrangements',
              'Iterative improvements and reliability work'
            ],
            ctaLabel: 'Discuss a Retainer',
            topicValue: 'Ongoing Technical Partnership'
          }
        ]
      },
      faq: {
        title: 'Pricing FAQs',
        description: 'Straightforward answers on how custom software projects are scoped, built and handed over.',
        items: [
          { label: 'What determines the cost of a project?', content: 'Scope, complexity, integrations, timeline and the support required. We provide a proposal based on your needs before work begins.' },
          { label: 'How long does development take?', content: 'It depends on project requirements. We agree on a schedule and milestones as part of the proposal.' },
          { label: 'Can I pay by milestones?', content: 'Milestone-based payment arrangements may be agreed in your project proposal.' },
          { label: 'Will I receive the source code?', content: 'Ownership and source code delivery are defined in your agreement, including any third-party licensing terms.' },
          { label: 'Do you offer maintenance after launch?', content: 'Maintenance and ongoing development can be arranged as part of a project or separate engagement.' },
          { label: 'How do I get a quote?', content: 'Share your project requirements using our enquiry form below and we will follow up with next steps.' }
        ]
      },
      enquiryForm: {
        headline: 'Start a Conversation',
        title: 'Tell us what you\'re building.',
        description: 'Share a brief overview of your goals and requirements. We\'ll review your enquiry and follow up with the right next step.',
        buttonLabel: 'Send Project Enquiry',
        successMessage: 'Thanks for sharing your project. We\'ll review your requirements and get in touch.',
        errorMessage: 'We couldn\'t send your enquiry. Your details are still here. Please try again.',
        topics: [
          'Custom Software Development',
          'AI & Intelligent Automation',
          'Digital Product Design (UI/UX)',
          'Systems & Cloud Engineering',
          'Security & Identity',
          'Technical Consulting',
          'Technical Advisory',
          'Ongoing Technical Partnership',
          'Other'
        ],
        budgets: [
          'Not sure yet',
          'Under $2,500',
          '$2,500 – $7,500',
          '$7,500 – $15,000',
          '$15,000+'
        ],
        timelines: [
          'Flexible / Exploring',
          'Within 1 month',
          '1 – 3 months',
          '3 – 6 months',
          'Ongoing partnership'
        ]
      }
    },
    learn: {
      status: 'prelaunch',
      headline: 'T-J Learn · Pre-Launch',
      title: 'Learn skills you can put to work.',
      description: 'We\'re preparing practical, structured learning resources designed to help you build real-world digital skills—accessible right from your T-J Technologies account.',
      prelaunchNotice: 'No courses are open for enrollment yet. Sign up below to be notified as soon as our first learning resources are released.',
      optInHeading: 'Get learning updates',
      optInDescription: 'Receive a short email when new courses and guides become available. No spam, unsubscribe anytime.',
      emailPlaceholder: 'you@example.com',
      buttonLabel: 'Get Learning Updates',
      successMessage: 'You\'re on the list! We\'ll email you when T-J Learn releases new resources.',
      existingMessage: 'You\'re already subscribed to learning updates.',
      invalidMessage: 'Please enter a valid email address.',
      pillarsTitle: 'How T-J Learn is being designed.',
      pillarsDescription: 'Focused on practical execution rather than theory alone, delivered through the same unified T-J Technologies account.',
      pillars: [
        {
          title: 'Practical, structured lessons',
          description: 'Clear modules built around concrete outcomes and exercises you can apply immediately.',
          icon: 'i-lucide-layers'
        },
        {
          title: 'One unified account',
          description: 'When courses launch, your purchases, downloads and learning progress live together inside My Account.',
          icon: 'i-lucide-user-check'
        },
        {
          title: 'Real-world foundations',
          description: 'Guided by practical engineering, product design and AI systems experience across active projects.',
          icon: 'i-lucide-compass'
        }
      ],
      topicsTitle: 'Planned subject areas',
      topics: [
        'Software Development',
        'Digital Design (UI/UX)',
        'AI & Automation',
        'Cloud & Systems',
        'Digital Productivity'
      ],
      secondaryCta: {
        label: 'Explore Available Products',
        to: '/products',
        color: 'neutral',
        variant: 'outline',
        icon: 'i-lucide-package'
      }
    },
    company: {
      about: {
        headline: 'About T-J Technologies',
        title: 'Building technological solutions for everyone.',
        description: 'We are T-J Technologies Limited, a technology company serving clients worldwide—building practical digital solutions and working toward a connected ecosystem of software, education and hardware.',
        secondaryParagraph: 'We believe people should have more than access to technology. They should have the knowledge to use it, the tools to apply it and the support to make it work for them.',
        visionTitle: 'Our vision',
        vision: 'Building technological solutions for everyone.',
        missionTitle: 'Our mission',
        mission: 'To empower people and businesses through digital solutions, practical education and reliable hardware.',
        philosophyTitle: 'Our philosophy',
        philosophyHeading: 'Human Profit.',
        philosophy: 'To us, innovation is meaningful when it creates real value for people. We put human needs at the center of our decisions, from the products we build to the guidance and support we provide.',
        pillarsTitle: 'How we are building T-J Technologies',
        pillarsDescription: 'We are growing step by step, expanding our resources and offerings as customer needs evolve.',
        pillars: [
          {
            title: 'Digital solutions',
            description: 'Software, digital products and technology services that solve practical problems.',
            icon: 'i-lucide-code-xml',
            to: '/solutions',
            statusNote: 'Available now'
          },
          {
            title: 'Education and training',
            description: 'Practical digital skills, course delivery and structured learning resources inside your account.',
            icon: 'i-lucide-graduation-cap',
            to: '/learn',
            statusNote: 'In preparation'
          },
          {
            title: 'Hardware',
            description: 'A planned offering of physical tools and equipment that complement digital skills and software.',
            icon: 'i-lucide-cpu',
            statusNote: 'Planned'
          }
        ],
        valuesTitle: 'What we value',
        valuesDescription: 'The principles guiding how we design, engineer and support everything we ship.',
        values: [
          { title: 'People first', description: 'We begin with real human needs.', icon: 'i-lucide-heart' },
          { title: 'Practical innovation', description: 'We create technology with a useful purpose.', icon: 'i-lucide-lightbulb' },
          { title: 'Professional depth', description: 'We approach our work with care, competence and continuous learning.', icon: 'i-lucide-layers' },
          { title: 'Accessible experiences', description: 'We aim to make technology easier to understand and use.', icon: 'i-lucide-accessibility' },
          { title: 'Lasting value', description: 'We prioritize dependable solutions that can grow with the people using them.', icon: 'i-lucide-shield-check' },
          { title: 'Global thinking, local understanding', description: 'We recognize real-world constraints while building for broader opportunities.', icon: 'i-lucide-globe' }
        ],
        founderTitle: 'Meet our founder',
        founderName: 'Timothy Ibitoye',
        founderRole: 'Founder, T-J Technologies',
        founderBio: 'Timothy is a software engineer and multidisciplinary technology professional whose work brings together engineering, product design, AI and technical leadership. He founded T-J Technologies around a simple belief: technology should empower people.',
        founderPortrait: '/assets/aistudio/timothy_photo_66d453d4.jpg',
        founderCtaLabel: 'Meet Timothy',
        founderCtaTo: '/portfolio',
        closingTitle: 'Let\'s build something useful.',
        closingDescription: 'Explore our products, review our client work or reach out to discuss your next project.'
      },
      contact: {
        headline: 'Contact',
        title: 'Let\'s talk about what you need.',
        description: 'Whether you\'re exploring a product, planning a software project or looking for assistance, we\'ll help you find the right next step.',
        topics: [
          'Project enquiries',
          'Product questions',
          'Customer support',
          'General enquiries'
        ],
        formTitle: 'Send us a message',
        formDescription: 'Fill in the details below and our team will respond to the email address you provide.',
        buttonLabel: 'Send Message',
        successMessage: 'Thanks for getting in touch. We\'ve received your message.',
        errorMessage: 'We couldn\'t send your message. Your details are still here. Please try again.',
        supportHeading: 'Need help with an order or account?',
        supportDescription: 'For order status, downloads, payments or technical assistance, open our dedicated Support portal for faster help.',
        supportCtaLabel: 'Open Support',
        supportCtaTo: '/chat',
        emailLabel: 'Direct email',
        responseNote: 'Serving clients worldwide · Remote & digital-first.'
      }
    },
    legal: {
      privacy: {
        title: 'Privacy Policy',
        updatedAt: 'December 2026',
        intro: 'T-J Technologies Limited (RC: 9232247) respects your privacy. This policy explains what information we collect, how we use it, and the choices you have when using our website, products and services.',
        sections: [
          {
            heading: '1. Information We Collect',
            body: 'We collect information you provide directly when creating an account, purchasing products, submitting a project enquiry, subscribing to updates or contacting support. This may include your name, email address, organization, enquiry details and order reference metadata.'
          },
          {
            heading: '2. How We Use Information',
            body: 'We use your information to provide requested products and services, verify payments, deliver digital access, respond to enquiries and support requests, and send updates you have explicitly opted in to receive. Transactional emails are kept separate from optional newsletter or learning updates.'
          },
          {
            heading: '3. Authentication & Third-Party Services',
            body: 'If you sign in using an external OAuth provider such as Google or GitHub, we receive authorized profile fields (name, email and avatar) strictly to authenticate your account. Payments are processed by configured third-party payment providers; T-J Technologies Limited does not store card numbers, payment PINs or one-time verification codes.'
          },
          {
            heading: '4. Data Protection & Retention',
            body: 'Information is transmitted over encrypted connections and accessed only as needed to operate the platform and assist you. We never sell or rent your personal information. We retain records only as long as required to deliver services, resolve disputes or meet legal obligations.'
          },
          {
            heading: '5. Your Choices & Contact',
            body: 'You can update your profile in Account Settings, unsubscribe from optional email updates at any time, or contact us at tjtechnologiesltd@gmail.com to request access, correction or deletion of your personal data.'
          }
        ]
      },
      terms: {
        title: 'Terms of Service',
        updatedAt: 'December 2026',
        intro: 'These Terms of Service govern your access to and use of the website, digital products, software and services provided by T-J Technologies Limited (RC: 9232247).',
        sections: [
          {
            heading: '1. Acceptance of Terms',
            body: 'By accessing our platform, creating an account or completing a purchase, you agree to these terms. If you do not agree, please discontinue use of our services.'
          },
          {
            heading: '2. Digital Products, Access & Licenses',
            body: 'Purchased software and digital resources grant you the access rights or license specified on the product listing and in your order confirmation. Licenses are non-transferable unless explicitly stated otherwise, and you may not redistribute protected files or share account credentials.'
          },
          {
            heading: '3. Custom Solutions & Project Engagements',
            body: 'Custom software, design, AI and consulting work are governed by written project proposals and agreements defining scope, milestones, ownership, source code delivery, currency and support terms. Submitting a project enquiry does not create a binding contract.'
          },
          {
            heading: '4. Accounts & Responsibilities',
            body: 'You are responsible for keeping your account credentials secure and for activity under your account. Never share passwords, payment PINs or verification codes. Notify support promptly if you suspect unauthorized access.'
          },
          {
            heading: '5. Payments & Refunds',
            body: 'Payments are processed through the enabled payment provider(s) shown at checkout. Orders are confirmed only after server-side payment verification. Refunds are governed by our Refund Policy. For questions, contact tjtechnologiesltd@gmail.com.'
          }
        ]
      },
      refunds: {
        title: 'Refund Policy',
        updatedAt: 'December 2026',
        intro: 'This policy outlines how refund requests are reviewed and handled by T-J Technologies Limited (RC: 9232247) across digital products and custom engagements.',
        sections: [
          {
            heading: '1. Digital Products & Software',
            body: 'Because downloadable files and digital access links are delivered immediately upon verified payment, eligibility for a refund depends on the specific product terms and whether the product was materially defective, misrepresented or undeliverable despite support assistance.'
          },
          {
            heading: '2. Duplicate or Failed-but-Debited Payments',
            body: 'If you were debited twice or debited for an order that was not confirmed, do not pay again. Contact Support with your order or transaction reference (never send card numbers, PINs or verification codes) so we can verify the transaction and reconcile or refund as appropriate.'
          },
          {
            heading: '3. Custom Software & Services',
            body: 'Refunds, cancellations and milestone adjustments for custom development or advisory engagements are governed by the signed project proposal or agreement for that engagement.'
          },
          {
            heading: '4. How to Request a Refund',
            body: 'Open Customer Support (/chat) or email tjtechnologiesltd@gmail.com with your order reference, the email used for purchase and a brief explanation of the issue. Each request is reviewed on its merits—we do not promise blanket refunds or unverified processing timelines.'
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
          label: 'Products & Learn',
          children: [
            { label: 'Software', to: '/products?type=software' },
            { label: 'Digital Resources', to: '/products?type=digital' },
            { label: 'Learn (Pre-Launch)', to: '/learn' }
          ]
        },
        {
          label: 'Solutions',
          children: [
            { label: 'Software Development', to: '/solutions#software-development' },
            { label: 'AI & Automation', to: '/solutions#ai-automation' },
            { label: 'Product Design', to: '/solutions#product-design' },
            { label: 'Cloud & Systems', to: '/solutions#cloud-systems' },
            { label: 'Technical Consulting', to: '/solutions#consulting' }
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
            { label: 'About Us', to: '/about' },
            { label: 'Our Work', to: '/work' },
            { label: 'Our Founder', to: '/portfolio' },
            { label: 'Contact', to: '/contact' }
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
        { label: 'Terms of Service', to: '/terms' },
        { label: 'Refund Policy', to: '/refunds' }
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
      categories: ['All', 'Technology', 'AI & Automation', 'Design & UX', 'Business', 'Learning & Skills', 'Building T-J']
    },
    helpCenter: {
      title: 'Help Center',
      description: 'Find answers. Keep moving. Everything you need to get started, use your purchases and manage your T-J Technologies account.',
      searchPlaceholder: 'Search guides and answers',
      categories: [
        { title: 'Getting Started', description: 'Accounts and platform overview.', icon: 'i-lucide-rocket', to: '/docs/getting-started' },
        { title: 'Orders & Payments', description: 'Payments, receipts and order status.', icon: 'i-lucide-credit-card', to: '/docs/getting-started' },
        { title: 'Digital Products', description: 'Downloads and software access.', icon: 'i-lucide-download', to: '/docs/getting-started' },
        { title: 'Learning', description: 'Updates and upcoming course access.', icon: 'i-lucide-graduation-cap', to: '/learn' },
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
      learn: {
        title: 'Digital Courses & Practical Skills - T-J Technologies',
        description: 'Build practical digital skills through T-J Technologies\' upcoming courses and learning resources.'
      },
      work: {
        title: 'Client Projects & Case Studies - T-J Technologies',
        description: 'Discover digital platforms, applications and client case studies delivered by T-J Technologies.'
      },
      about: {
        title: 'About T-J Technologies - Built For You',
        description: 'Learn about T-J Technologies, the Human Profit philosophy and our vision of technology for everyone.'
      },
      contact: {
        title: 'Contact T-J Technologies',
        description: 'Get in touch with T-J Technologies about products, projects and collaboration.'
      },
      refunds: {
        title: 'Refund Policy - T-J Technologies Limited',
        description: 'How refund requests are reviewed and handled for T-J Technologies Limited digital products and custom engagements.'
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
