import type { ComponentType, SVGProps } from 'react'
import { CodeIcon, HomeIcon, ProgressIcon, ResourcesIcon, RoadmapIcon, SettingsIcon, TutorIcon } from './icons'

export interface NavItem {
  to: string
  label: string
  /** Shorter label for the phone tab bar */
  shortLabel: string
  icon: ComponentType<SVGProps<SVGSVGElement>>
  /** Phone tab bar. Six labels do not fit, so the tutor stays off it. */
  phoneTab: boolean
}

export const navItems: NavItem[] = [
  { to: '/', label: 'Dashboard', shortLabel: 'Home', icon: HomeIcon, phoneTab: true },
  { to: '/roadmap', label: 'My Roadmap', shortLabel: 'Roadmap', icon: RoadmapIcon, phoneTab: true },
  { to: '/code', label: 'Code', shortLabel: 'Code', icon: CodeIcon, phoneTab: true },
  { to: '/tutor', label: 'AI Tutor', shortLabel: 'Tutor', icon: TutorIcon, phoneTab: false },
  { to: '/resources', label: 'Resources', shortLabel: 'Resources', icon: ResourcesIcon, phoneTab: true },
  { to: '/progress', label: 'My Progress', shortLabel: 'Progress', icon: ProgressIcon, phoneTab: true },
  { to: '/settings', label: 'Settings', shortLabel: 'Settings', icon: SettingsIcon, phoneTab: false },
]

export const phoneNavItems = navItems.filter((item) => item.phoneTab)
