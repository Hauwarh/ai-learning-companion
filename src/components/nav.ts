import type { ComponentType, SVGProps } from 'react'
import { HomeIcon, ProgressIcon, ResourcesIcon, RoadmapIcon, TutorIcon } from './icons'

export interface NavItem {
  to: string
  label: string
  /** Shorter label for the phone tab bar */
  shortLabel: string
  icon: ComponentType<SVGProps<SVGSVGElement>>
}

export const navItems: NavItem[] = [
  { to: '/', label: 'Dashboard', shortLabel: 'Home', icon: HomeIcon },
  { to: '/roadmap', label: 'My Roadmap', shortLabel: 'Roadmap', icon: RoadmapIcon },
  { to: '/tutor', label: 'AI Tutor', shortLabel: 'Tutor', icon: TutorIcon },
  { to: '/resources', label: 'Resources', shortLabel: 'Resources', icon: ResourcesIcon },
  { to: '/progress', label: 'My Progress', shortLabel: 'Progress', icon: ProgressIcon },
]
