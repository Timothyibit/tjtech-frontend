import type { ParsedContent } from '@nuxt/content'
import type { Avatar, Badge, Link } from '#ui/types'

export interface BlogPost extends ParsedContent {
  title: string
  description: string
  date: string
  image?: HTMLImageElement
  badge?: Badge
  authors?: ({
    name: string
    description?: string
    avatar: Avatar
  } & Link)[]
}



import type { AvatarProps } from '@nuxt/ui'

export type UserStatus = 'subscribed' | 'unsubscribed' | 'bounced'
export type SaleStatus = 'paid' | 'failed' | 'refunded'

export interface User {
  id: number
  name: string
  email: string
  avatar?: AvatarProps
  status: UserStatus
  location: string
}

export interface SupportMessageItem {
  id: string
  conversation_id: string
  sender_type: 'customer' | 'support_assistant' | 'support_agent'
  sender_name: string
  sender_email?: string | null
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

export interface SupportEventItem {
  id: number
  conversation_id: string
  conversation_title?: string | null
  customer_name?: string | null
  customer_email?: string | null
  event_type: string
  actor: string
  latency_ms?: number | null
  detail: string
  created_at: string
}

export interface SupportOverviewMetrics {
  totalConversations: number
  activeConversations: number
  waitingAgentCount: number
  aiHandledCount: number
  resolvedCount: number
  unreadCount: number
  avgAiLatencyMs: number
  aiSuccessCount: number
  aiFailureCount: number
  aiSuccessRate: number
}

export interface Mail {
  id: string | number
  unread?: boolean
  from: {
    name: string
    email: string
    avatar?: AvatarProps
  }
  subject: string
  body: string
  date: string
  channel?: 'ai_support' | 'in_app_message'
  status?: 'open' | 'waiting_agent' | 'replied' | 'resolved'
  category?: string
  messageCount?: number
  messages?: SupportMessageItem[]
}

export interface Member {
  name: string
  username: string
  role: 'member' | 'owner'
  avatar: AvatarProps
}

export interface Stat {
  title: string
  icon: string
  value: number | string
  variation: number
  formatter?: (value: number) => string
}

export interface Sale {
  id: string
  date: string
  status: SaleStatus
  email: string
  amount: number
}

export interface Notification {
  id: number
  unread?: boolean
  sender: User
  body: string
  date: string
}

export type Period = 'daily' | 'weekly' | 'monthly'

export interface Range {
  start: Date
  end: Date
}
