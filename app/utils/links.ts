import type { NavigationMenuItem } from '@nuxt/ui'

export const navLinks: NavigationMenuItem[] = [
  {
    label: 'Portfolio',
    icon: 'i-lucide-sparkles',
    to: '/portfolio'
  },
  {
    label: 'Projects',
    icon: 'i-lucide-folder-kanban',
    to: '/portfolio/projects'
  },
  {
    label: 'About',
    icon: 'i-lucide-user',
    to: '/portfolio/about'
  },
  {
    label: 'Speaking',
    icon: 'i-lucide-mic',
    to: '/portfolio/speaking'
  },
  {
    label: 'T-J Technologies',
    icon: 'i-lucide-globe',
    to: '/'
  }
]
