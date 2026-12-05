export const ROUTES = {
  home: '/',
  about: '/about',
  projects: '/projects',
  project: (slug: string) => `/projects/${slug}`,
  research: '/research',
  researchArticle: (slug: string) => `/research/${slug}`,
  resume: '/resume',
  contact: '/contact',
} as const
