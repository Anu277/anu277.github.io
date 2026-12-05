import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Container } from '@/components/layout/Container'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { cn } from '@/lib/cn'
import { ROUTES } from '@/constants/routes'
import { PROJECTS } from '@/data/projects'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import type { Project, ProjectCategory } from '@/types/project'

const CATEGORIES: ProjectCategory[] = ['Computer Vision', 'Generative AI', 'Edge AI', 'AI Infrastructure', 'Robotics', 'Backend', 'Desktop', 'Research']

const GROUPS: { id: string; title: string; note: string; match: (p: Project) => boolean }[] = [
  { id: 'own', title: 'My own products', note: 'Built on my own, from idea to release', match: (p) => p.origin === 'Personal' },
  { id: 'eizen', title: 'Eizen AI', note: 'AI Engineer · Nov 2025 – Jul 2026', match: (p) => p.company === 'Eizen AI' },
  { id: 'gloomdev', title: 'GLOOMDEV', note: 'Web Developer Intern · Jul – Dec 2024', match: (p) => p.company === 'GloomDev' },
]

// Featured projects (Orieon) first, then hardest first.
const byDifficulty = (a: Project, b: Project) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || b.difficulty - a.difficulty

function shortDuration(duration: string) {
  const years = duration.match(/\d{4}/g)
  if (!years) return duration
  return years[0] === years[years.length - 1] ? years[0] : `${years[0]}–${years[years.length - 1].slice(2)}`
}

function ProjectRow({ project, index, active, onActivate }: { project: Project; index: number; active: boolean; onActivate: () => void }) {
  return (
    <li>
      <Link
        to={ROUTES.project(project.slug)}
        onMouseEnter={onActivate}
        onFocus={onActivate}
        className={cn(
          'group relative grid grid-cols-[2.25rem_1fr_auto] items-start gap-4 border-b border-border py-5 pl-3 pr-1 transition-colors sm:grid-cols-[3rem_1fr_auto] sm:py-6',
          active ? 'lg:bg-surface' : 'hover:bg-surface/60',
          project.featured && 'bg-accent/[0.06] hover:bg-accent/[0.09] lg:bg-accent/[0.06]',
        )}
      >
        <span className={cn('absolute inset-y-0 left-0 w-0.5 transition-colors', project.featured ? 'w-1 bg-accent' : active ? 'lg:bg-accent' : 'bg-transparent')} aria-hidden="true" />
        <span className="pt-1 font-mono text-xs text-text-muted">{String(index).padStart(2, '0')}</span>
        <span className="min-w-0">
          {project.featured && (
            <span className="mb-2 inline-block bg-accent px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-background">Featured</span>
          )}
          <span className={cn('block text-lg font-medium leading-snug tracking-tight transition-colors sm:text-xl', active || project.featured ? 'text-text-primary lg:text-accent' : 'text-text-primary', project.featured && 'sm:text-2xl')}>
            {project.title}
          </span>
          <span className="mt-1.5 text-sm leading-relaxed text-text-secondary line-clamp-3 lg:line-clamp-1">{project.summary}</span>
          <span className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[11px] text-text-muted">
            {project.categories.map((category) => <span key={category}>{category}</span>)}
            {project.status !== 'Shipped' && <span className="text-accent">{project.status}</span>}
          </span>
        </span>
        <span className="flex items-center gap-3 pt-1">
          <span className="hidden font-mono text-xs text-text-muted sm:block">{shortDuration(project.duration)}</span>
          <ArrowUpRight className={cn('size-4 transition', active ? 'text-text-muted lg:text-accent' : 'text-text-muted group-hover:text-text-primary')} />
        </span>
      </Link>
    </li>
  )
}

function PreviewPanel({ project }: { project: Project }) {
  return (
    <div key={project.slug} className="animate-[pv-panel_0.3s_ease-out] border border-border bg-surface p-7">
      <div className="mb-6 flex items-center justify-between gap-4">
        <StatusBadge status={project.status} />
        <span className="font-mono text-xs text-text-muted">{project.duration}</span>
      </div>
      <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.14em] text-accent">{project.company ?? 'My own product'}</p>
      <h2 className="mb-4 text-2xl font-medium leading-tight tracking-tight text-text-primary">{project.title}</h2>
      <p className="mb-7 leading-relaxed text-text-secondary">{project.summary}</p>
      <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">Built with</p>
      <div className="mb-8 flex flex-wrap gap-1.5">
        {project.technologies.map((tech) => (
          <span key={tech} className="border border-border px-2 py-1 font-mono text-[11px] text-text-secondary">{tech}</span>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-border pt-6 text-sm">
        <Link to={ROUTES.project(project.slug)} className="inline-flex items-center gap-1.5 text-accent hover:text-accent-hover">Read the case study <ArrowRight className="size-4" /></Link>
        {project.links?.demo && (
          <a href={project.links.demo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-text-secondary hover:text-accent">
            {project.links.demo.replace(/^https?:\/\/|\/$/g, '')} <ArrowUpRight className="size-3.5" />
          </a>
        )}
        {project.links?.repo && (
          <a href={project.links.repo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-text-secondary hover:text-accent">
            GitHub <ArrowUpRight className="size-3.5" />
          </a>
        )}
      </div>
    </div>
  )
}

export function Projects() {
  useDocumentMeta('Projects, Anurag Bheemani', 'Every project Anurag Bheemani has built: his own AI products, production computer vision at Eizen AI, and backend work.')
  const [filter, setFilter] = useState<ProjectCategory | 'All'>('All')

  const counts = useMemo(() => {
    const map = new Map<ProjectCategory, number>()
    PROJECTS.forEach((p) => p.categories.forEach((c) => map.set(c, (map.get(c) ?? 0) + 1)))
    return map
  }, [])
  const categories = CATEGORIES.filter((c) => counts.has(c))
  const filtered = filter === 'All' ? PROJECTS : PROJECTS.filter((p) => p.categories.includes(filter))
  const groups = GROUPS.map((group) => ({ ...group, projects: filtered.filter(group.match).sort(byDifficulty) })).filter((g) => g.projects.length > 0)
  const ordered = groups.flatMap((g) => g.projects)

  const [activeSlug, setActiveSlug] = useState<string | undefined>((ordered.find((p) => p.featured) ?? ordered[0])?.slug)
  const active = ordered.find((p) => p.slug === activeSlug) ?? ordered.find((p) => p.featured) ?? ordered[0]

  const ownCount = PROJECTS.filter((p) => p.origin === 'Personal').length
  let rowIndex = 0

  return (
    <>
      <section className="border-b border-border">
        <Container className="py-16 md:py-24">
          <p className="section-kicker">Projects</p>
          <h1 className="mb-6 max-w-4xl text-4xl font-semibold leading-[1.05] tracking-[-0.04em] text-text-primary text-balance sm:text-6xl">
            Everything I&apos;ve built, in one place.
          </h1>
          <p className="max-w-[62ch] text-lg leading-relaxed text-text-secondary">
            {PROJECTS.length} projects: {ownCount} products I built on my own, like Orieon and PaperTail, plus the computer vision systems I shipped at Eizen AI and backend work from my internship. Filter by area, and open any project for the full story.
          </p>
        </Container>
      </section>

      <div className="sticky top-16 z-30 border-b border-border bg-background/95 backdrop-blur-md">
        <Container>
          <div className="flex gap-2 overflow-x-auto py-3.5" role="group" aria-label="Filter projects by area">
            {(['All', ...categories] as const).map((c) => {
              const isActive = filter === c
              const count = c === 'All' ? PROJECTS.length : counts.get(c)
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => { setFilter(c); setActiveSlug(undefined) }}
                  className={cn('flex shrink-0 items-center gap-2 border px-3.5 py-2 text-xs transition-colors', isActive ? 'border-accent bg-accent text-background' : 'border-border text-text-secondary hover:border-text-muted hover:text-text-primary')}
                >
                  {c === 'All' ? 'All projects' : c}
                  <span className={cn('font-mono text-[10px]', isActive ? 'text-background/70' : 'text-text-muted')}>{count}</span>
                </button>
              )
            })}
          </div>
        </Container>
      </div>

      <section className="py-14 md:py-20">
        <Container className="grid gap-12 lg:grid-cols-[1fr_24rem] lg:gap-14">
          <div className="space-y-14">
            {groups.map((group) => (
              <div key={group.id}>
                <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-text-muted/40 pb-4">
                  <h2 className="text-2xl font-medium tracking-tight text-text-primary">{group.title}</h2>
                  <p className="font-mono text-xs text-text-muted">{group.note} · {group.projects.length}</p>
                </div>
                <ul>
                  {group.projects.map((project) => (
                    <ProjectRow key={project.slug} project={project} index={++rowIndex} active={active?.slug === project.slug} onActivate={() => setActiveSlug(project.slug)} />
                  ))}
                </ul>
              </div>
            ))}
            {ordered.length === 0 && <p className="border border-border p-8 text-text-secondary">No projects in this area yet.</p>}
          </div>

          <aside className="hidden lg:block" aria-label="Project preview">
            <div className="sticky top-40">
              <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">Hover a project to preview</p>
              {active && <PreviewPanel project={active} />}
            </div>
          </aside>
        </Container>
      </section>
    </>
  )
}
