export interface SiteLink {
  label: string
  to: string
  icon?: string
  target?: string
  color?: string
  variant?: string
  trailing?: boolean
  size?: string
}

export interface SiteBrand {
  name: string
  registeredName: string
  registrationNumber: string
  tagline: string
  philosophy: string
  founder: string
  mission: string
  vision: string
  philosophyDescription: string
  email: string
  globalBadge: string
}

export interface SiteNavItem {
  label: string
  to: string
  matchPrefix?: string
}

export interface SiteNavigation {
  items: SiteNavItem[]
  signInLabel: string
  getStartedLabel: string
}

export interface SiteFeatureItem {
  name?: string
  title?: string
  description: string
  icon: string
  to?: string
}

export interface SiteHomeSection {
  id?: string
  title: string
  description: string
  orientation?: 'horizontal' | 'vertical'
  reverse?: boolean
  features: SiteFeatureItem[]
}

export interface SiteTestimonialItem {
  quote: string
  user: {
    name: string
    description: string
    to?: string
    avatar?: {
      src: string
      alt: string
    }
  }
}

export interface SiteHomeContent {
  title: string
  description: string
  heroSubline: string
  heroLinks: SiteLink[]
  sections: SiteHomeSection[]
  features: {
    title: string
    description: string
    items: SiteFeatureItem[]
  }
  featuredWork: {
    headline: string
    title: string
    description: string
    ctaLabel: string
    ctaTo: string
    items: {
      title: string
      description: string
      image: string
      to: string
      tag?: string
      fit?: 'cover' | 'contain'
    }[]
  }
  testimonials: {
    headline: string
    title: string
    description: string
    items: SiteTestimonialItem[]
  }
  cta: {
    title: string
    description: string
    links: SiteLink[]
  }
}

export interface SitePricingPlan {
  title: string
  subtitle?: string
  description: string
  price: {
    month: string
    year: string
  }
  billing_period: string
  billing_cycle: string
  highlight?: boolean
  scale?: boolean
  button: SiteLink
  features: string[]
}

export interface SiteFreelanceRate {
  service: string
  startingPrice: string
}

export interface SiteFaqItem {
  label: string
  content: string
  category?: string
}

export interface SitePricingContent {
  title: string
  description: string
  subline: string
  tabs: { label: string, value: string }[]
  plans: SitePricingPlan[]
  pricingNote: string
  retainer: {
    title: string
    description: string
    button: SiteLink
  }
  freelance: {
    title: string
    description: string
    note: string
    items: SiteFreelanceRate[]
  }
  logos: {
    title: string
    icons: string[]
  }
  faq: {
    title: string
    description: string
    items: SiteFaqItem[]
  }
}

export interface SiteFooterColumn {
  label: string
  children: SiteLink[]
}

export interface SiteFooterContent {
  tagline: string
  description: string
  portfolioLinkLabel: string
  columns: SiteFooterColumn[]
  newsletter: {
    heading: string
    description: string
    placeholder: string
    buttonLabel: string
    successMessage: string
    existingMessage: string
    invalidMessage: string
  }
  legalLine: string
  legalLinks: SiteLink[]
  socials: {
    icon: string
    to: string
    target?: string
    ariaLabel: string
  }[]
}

export interface SiteSupportContent {
  brandLabel: string
  badgeLabel: string
  description: string
  assistantName: string
  assistantIntro: string
  promptPlaceholder: string
  humanSupportLabel: string
  newConversationLabel: string
  searchPlaceholder: string
  privacyNotice: string
  fallbackMessage: string
  messageSentNotice: string
  quickTopics: {
    label: string
    icon: string
    action: 'chat' | 'message'
  }[]
}

export interface SiteStoreCopy {
  searchPlaceholder: string
  emptySearch: string
  emptyCart: string
  continueShopping: string
  addedToCart: string
  checkoutTitle: string
  paymentPending: string
  paymentSuccess: string
  paymentFailed: string
  digitalDeliveryReady: string
  orderHistoryLabel: string
  downloadsLabel: string
  outOfStockLabel: string
  reviewsLabel: string
  noReviewsLabel: string
  downloadButton: string
  courseAccessButton: string
}

export interface SiteChangelogRelease {
  date: string
  displayDate: string
  badge: string
  title: string
  description: string
  body: string
}

export interface SiteChangelogContent {
  title: string
  description: string
  categories: string[]
  releases: SiteChangelogRelease[]
}

export interface SiteBlogContent {
  title: string
  description: string
  categories: string[]
}

export interface SiteHelpCenterContent {
  title: string
  description: string
  searchPlaceholder: string
  categories: {
    title: string
    description: string
    icon: string
    to: string
  }[]
}

export interface SiteUxCopy {
  auth: {
    signInHeading: string
    signInDescription: string
    registerHeading: string
    registerDescription: string
    invalidCredentials: string
    sessionExpired: string
    signOutLabel: string
  }
  dashboard: {
    description: string
    ordersLabel: string
    downloadsLabel: string
    billingLabel: string
    securityLabel: string
    profileLabel: string
    supportLabel: string
    noOrders: string
    noDownloads: string
    saveButton: string
    savedConfirmation: string
  }
  errors: {
    notFound: string
    notFoundAction: string
    serverError: string
    serverErrorAction: string
    offline: string
    offlineAction: string
    restricted: string
    restrictedAction: string
  }
}

export interface SiteSeoEntry {
  title: string
  description: string
}

export interface SitePayload {
  brand: SiteBrand
  navigation: SiteNavigation
  home: SiteHomeContent
  pricing: SitePricingContent
  footer: SiteFooterContent
  support: SiteSupportContent
  store: SiteStoreCopy
  changelog: SiteChangelogContent
  blog: SiteBlogContent
  helpCenter: SiteHelpCenterContent
  uxCopy: SiteUxCopy
  seo: Record<string, SiteSeoEntry>
}

export type SiteSectionKey = keyof SitePayload

export interface SiteAdminResponse {
  sections: SitePayload
  customized_sections: SiteSectionKey[]
  allowed_sections: SiteSectionKey[]
  updated_at: string | null
}
