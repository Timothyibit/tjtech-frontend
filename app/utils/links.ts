import type { NavigationMenuItem } from '@nuxt/ui'

export const navLinks: NavigationMenuItem[] = [{
  label: 'Home',
  icon: 'i-lucide-home',
  to: '/portfolio'
}, {
  label: 'Projects',
  icon: 'i-lucide-folder',
  to: '/portfolio/projects'
}, {
  label: 'Blog',
  icon: 'i-lucide-file-text',
  to: '/blog'
}, {
  label: 'Speaking',
  icon: 'i-lucide-mic',
  to: '/portfolio/speaking'
}, {
  label: 'About',
  icon: 'i-lucide-user',
  to: '/portfolio/about'
}]
