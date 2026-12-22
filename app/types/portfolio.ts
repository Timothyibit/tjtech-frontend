export interface PortfolioLink {
  label?: string
  to: string
  target?: string
  color?: 'primary' | 'secondary' | 'neutral' | 'success' | 'warning' | 'error' | 'info'
  variant?: 'solid' | 'outline' | 'soft' | 'subtle' | 'ghost' | 'link'
  icon?: string
  ariaLabel?: string
}

export interface PortfolioImage {
  src: string
  alt: string
  fit?: 'cover' | 'contain'
  caption?: string
}

export interface PortfolioProfile {
  name: string
  tagline: string
  description: string
  portraitLight: string
  portraitDark: string
  portraitAlt: string
  email: string
  companyEmail: string
  cvLink: string
  meetingLink: string
  available: boolean
  availabilityLabel: string
  unavailableLabel: string
}

export interface PortfolioHero {
  links: PortfolioLink[]
  images: PortfolioImage[]
}

export interface PortfolioAboutBlock {
  title: string
  description: string
}

export interface PortfolioExperienceItem {
  position: string
  date: string
  company: {
    name: string
    logo: string
    url: string
    color?: string
  }
}

export interface PortfolioExperience {
  title: string
  items: PortfolioExperienceItem[]
}

export interface PortfolioCapabilityItem {
  title: string
  description: string
  icon: string
}

export interface PortfolioCapabilities {
  title: string
  description: string
  items: PortfolioCapabilityItem[]
}

export interface PortfolioProjectsPage {
  title: string
  description: string
  sectionTitle: string
  sectionDescription: string
  exploreAllLabel: string
  links: PortfolioLink[]
}

export interface PortfolioProject {
  id: string
  title: string
  category: string
  ownershipType?: 'client' | 'tj-product' | 'collaborative' | 'portfolio'
  ownershipLabel?: string
  year?: string
  industry?: string
  role: string
  contributors: string
  description: string
  challenge?: string
  solution?: string
  outcome?: string
  impact: string
  testimonialQuote?: string
  testimonialAuthor?: string
  image: string
  fit: 'cover' | 'contain'
  screenshots: string[]
  url: string
  secondaryUrl: string
  secondaryLabel: string
  repoUrl: string
  tags: string[]
  date: string
  featured: boolean
}

export interface PortfolioEducation {
  institution: string
  degree: string
  period: string
  highlights: string
}

export interface PortfolioCertification {
  title: string
  issuer: string
  issued: string
  credentialId: string
  verifyUrl?: string
}

export interface PortfolioStackGroup {
  label: string
  value: string
}

export interface PortfolioCredentials {
  title: string
  description: string
  education: PortfolioEducation
  certifications: PortfolioCertification[]
  stack: PortfolioStackGroup[]
}

export interface PortfolioBlogSettings {
  title: string
  description: string
  maxPosts: number
  featuredArticleIds: Array<string | number>
  autoFallback: boolean
}

export interface PortfolioTestimonial {
  quote: string
  author: {
    name: string
    description: string
    avatar: {
      src: string
      alt: string
    }
  }
}

export interface PortfolioFaqQuestion {
  label: string
  content: string
}

export interface PortfolioFaqCategory {
  title: string
  questions: PortfolioFaqQuestion[]
}

export interface PortfolioFaq {
  title: string
  description: string
  categories: PortfolioFaqCategory[]
}

export interface PortfolioCta {
  title: string
  description: string
  links: PortfolioLink[]
}

export interface PortfolioAboutPage {
  title: string
  description: string
  portrait: string
  portraitAlt: string
  content: string
  images: PortfolioImage[]
}

export interface PortfolioSpeakingEvent {
  category: 'Conference' | 'Live talk' | 'Podcast'
  title: string
  date: string
  location: string
  url: string
}

export interface PortfolioSpeakingPage {
  title: string
  description: string
  links: PortfolioLink[]
  events: PortfolioSpeakingEvent[]
}

export interface PortfolioFooterConfig {
  credits: string
  links: PortfolioLink[]
}

export interface PortfolioSeoEntry {
  title: string
  description: string
}

export interface PortfolioSeo {
  home: PortfolioSeoEntry
  about: PortfolioSeoEntry
  projects: PortfolioSeoEntry
  speaking: PortfolioSeoEntry
}

export interface PortfolioPayload {
  profile: PortfolioProfile
  hero: PortfolioHero
  about: PortfolioAboutBlock
  experience: PortfolioExperience
  capabilities: PortfolioCapabilities
  projectsPage: PortfolioProjectsPage
  projects: PortfolioProject[]
  credentials: PortfolioCredentials
  blog: PortfolioBlogSettings
  testimonials: PortfolioTestimonial[]
  faq: PortfolioFaq
  cta: PortfolioCta
  aboutPage: PortfolioAboutPage
  speakingPage: PortfolioSpeakingPage
  footerLinks: PortfolioFooterConfig
  seo: PortfolioSeo
}

export type PortfolioSectionKey = keyof PortfolioPayload

export interface PortfolioAdminResponse {
  sections: PortfolioPayload
  customized_sections: PortfolioSectionKey[]
  allowed_sections: PortfolioSectionKey[]
  updated_at: string | null
}
