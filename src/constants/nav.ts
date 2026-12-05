import { ROUTES } from '@/constants/routes'
import type { NavLink } from '@/types/nav'

export const NAV_LINKS: NavLink[] = [
  { label: 'Projects', href: ROUTES.projects },
  { label: 'Resume', href: ROUTES.resume },
  { label: 'Experiments', href: ROUTES.research },
  { label: 'About', href: ROUTES.about },
  { label: 'Contact', href: ROUTES.contact },
]
