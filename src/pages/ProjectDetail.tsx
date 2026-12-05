import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { Container } from '@/components/layout/Container'
import { Reveal } from '@/components/animations/Reveal'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { GithubRepoBadge } from '@/components/ui/GithubRepoBadge'
import { buttonVariants } from '@/components/ui/buttonVariants'
import { cn } from '@/lib/cn'
import { scrollToElement } from '@/lib/lenis'
import { ROUTES } from '@/constants/routes'
import { PROJECTS } from '@/data/projects'
import { CASE_STUDIES } from '@/data/caseStudies'
import { RESEARCH_NOTES } from '@/data/research'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import type { CaseStudy } from '@/types/caseStudy'
import type { Project } from '@/types/project'

type Block =
  | { id: string; title: string; kind: 'prose'; paragraphs: string[] }
  | { id: string; title: string; kind: 'list'; items: string[] }
  | { id: string; title: string; kind: 'metrics'; metrics: NonNullable<CaseStudy['metrics']> }

const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

function buildBlocks(cs: CaseStudy): Block[] {
  const blocks: Block[] = [{ id: 'problem', title: 'The problem', kind: 'prose', paragraphs: cs.problem }]
  if (cs.requirements?.length) blocks.push({ id: 'requirements', title: 'What it had to do', kind: 'list', items: cs.requirements })
  if (cs.constraints?.length) blocks.push({ id: 'constraints', title: 'Constraints', kind: 'list', items: cs.constraints })
  if (cs.architecture?.length) blocks.push({ id: 'architecture', title: 'Architecture', kind: 'list', items: cs.architecture })
  cs.technologyDecisions?.forEach((s) => blocks.push({ id: `d-${slugify(s.heading)}`, title: s.heading, kind: 'prose', paragraphs: s.paragraphs }))
  cs.implementation?.forEach((s) => blocks.push({ id: `i-${slugify(s.heading)}`, title: s.heading, kind: 'prose', paragraphs: s.paragraphs }))
  if (cs.challenges?.length) blocks.push({ id: 'challenges', title: 'What was hard', kind: 'list', items: cs.challenges })
  if (cs.metrics?.length) blocks.push({ id: 'results', title: 'Results', kind: 'metrics', metrics: cs.metrics })
  blocks.push({ id: 'lessons', title: 'What I learned', kind: 'list', items: cs.lessonsLearned })
  return blocks
}

/** Same order as the Projects page: own products, then Eizen AI, then GLOOMDEV; featured and hardest first. */
function orderedProjects() {
  const groupRank = (p: Project) => (p.origin === 'Personal' ? 0 : p.company === 'Eizen AI' ? 1 : 2)
  return [...PROJECTS].sort((a, b) =>
    groupRank(a) - groupRank(b) || Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || b.difficulty - a.difficulty)
}

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    const elements = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el))
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-20% 0px -65% 0px' },
    )
    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [ids])
  return active
}

function Glance({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="bg-background p-5">
      <dt className="mb-2 font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">{label}</dt>
      <dd className="text-sm leading-snug text-text-primary">{children}</dd>
    </div>
  )
}

function BlockBody({ block }: { block: Block }) {
  if (block.kind === 'prose') {
    return <div className="space-y-5">{block.paragraphs.map((p, i) => <p key={i} className="text-[1.0625rem] leading-[1.8] text-text-secondary">{p}</p>)}</div>
  }
  if (block.kind === 'list') {
    return (
      <ul className="space-y-4">
        {block.items.map((item, i) => (
          <li key={i} className="flex gap-4 text-[1.0625rem] leading-[1.75] text-text-secondary">
            <span className="mt-3 h-px w-3 shrink-0 bg-accent" aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>
    )
  }
  return (
    <div className="grid gap-px border border-border bg-border sm:grid-cols-2">
      {block.metrics.map((m) => (
        <div key={m.label} className="bg-background p-6">
          <p className="mb-2 text-3xl font-semibold tracking-tight text-accent">{m.value}</p>
          <p className="mb-1 text-sm font-medium text-text-primary">{m.label}</p>
          <p className="text-sm leading-relaxed text-text-muted">{m.context}</p>
        </div>
      ))}
    </div>
  )
}

export function ProjectDetail() {
  const { slug } = useParams<{ slug: string }>()
  const project = PROJECTS.find((p) => p.slug === slug)
  const caseStudy = slug ? CASE_STUDIES[slug] : undefined

  useDocumentMeta(
    project ? `${project.title}, Anurag Bheemani` : 'Project not found',
    caseStudy?.executiveSummary ?? project?.summary,
  )

  const blocks = useMemo(() => (caseStudy ? buildBlocks(caseStudy) : []), [caseStudy])
  const ids = useMemo(() => ['summary', ...blocks.map((b) => b.id)], [blocks])
  const activeId = useActiveSection(ids)

  if (!project) return <Navigate to={ROUTES.projects} replace />

  const order = orderedProjects()
  const position = order.findIndex((p) => p.slug === project.slug)
  const next = order[(position + 1) % order.length]
  const keyMetric = caseStudy?.metrics?.[0]
  const relatedNotes = (caseStudy?.relatedResearchSlugs ?? [])
    .map((noteSlug) => RESEARCH_NOTES.find((n) => n.slug === noteSlug))
    .filter((n): n is (typeof RESEARCH_NOTES)[number] => n !== undefined)

  const jump = (id: string) => {
    const el = document.getElementById(id)
    if (el) scrollToElement(el, -110)
  }

  return (
    <>
      {/* Header */}
      <section className="border-b border-border">
        <Container className="pb-12 pt-12 md:pb-16 md:pt-16">
          <Link to={ROUTES.projects} className="mb-10 inline-flex items-center gap-2 text-sm text-text-muted transition hover:text-text-primary">
            <ArrowLeft className="size-4" /> All projects
          </Link>

          <p className="section-kicker">{project.company ? `${project.company} · ${project.categories.join(' / ')}` : `My own product · ${project.categories.join(' / ')}`}</p>
          <h1 className="mb-6 max-w-5xl text-4xl font-semibold leading-[1.04] tracking-[-0.045em] text-text-primary text-balance sm:text-6xl">{project.title}</h1>
          <p className="mb-9 max-w-[64ch] text-lg leading-relaxed text-text-secondary sm:text-xl">{project.summary}</p>

          {(project.links?.demo || project.links?.repo) && (
            <div className="mb-12 flex flex-wrap items-center gap-3">
              {project.links.demo && (
                <a href={project.links.demo} target="_blank" rel="noopener noreferrer" className={cn(buttonVariants(), 'px-5')}>
                  Visit {project.links.demo.replace(/^https?:\/\/|\/$/g, '')} <ArrowUpRight className="size-4" />
                </a>
              )}
              {project.links.repo && (
                <>
                  <a href={project.links.repo} target="_blank" rel="noopener noreferrer" className={cn(buttonVariants({ variant: 'outline' }), 'px-5')}>
                    View on GitHub <ArrowUpRight className="size-4" />
                  </a>
                  <span className="ml-1"><GithubRepoBadge repoUrl={project.links.repo} /></span>
                </>
              )}
            </div>
          )}

          <dl className={cn('grid gap-px border border-border bg-border grid-cols-2', keyMetric ? 'lg:grid-cols-5' : 'lg:grid-cols-4')}>
            <Glance label="Made at">{project.company ?? 'Independent'}</Glance>
            <Glance label="When">{project.duration}</Glance>
            <Glance label="Status"><StatusBadge status={project.status} /></Glance>
            <Glance label="Stack">{project.technologies.slice(0, 4).join(' · ')}{project.technologies.length > 4 && <span className="text-text-muted"> +{project.technologies.length - 4}</span>}</Glance>
            {keyMetric && (
              <div className="col-span-2 bg-background p-5 lg:col-span-1">
                <dt className="mb-2 font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">Key result</dt>
                <dd><span className="text-2xl font-semibold tracking-tight text-accent">{keyMetric.value}</span> <span className="text-sm text-text-secondary">{keyMetric.label}</span></dd>
              </div>
            )}
          </dl>
        </Container>
      </section>

      {/* Body */}
      <section className="py-16 md:py-24">
        <Container className="grid gap-12 lg:grid-cols-[13rem_1fr] lg:gap-20">
          {caseStudy && (
            <nav className="hidden lg:block" aria-label="On this page">
              <div className="sticky top-28">
                <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">On this page</p>
                <ol className="space-y-1 border-l border-border">
                  {[{ id: 'summary', title: 'Summary' }, ...blocks].map((b) => (
                    <li key={b.id}>
                      <button
                        type="button"
                        onClick={() => jump(b.id)}
                        className={cn('-ml-px block border-l py-1.5 pl-4 text-left text-sm leading-snug transition-colors', activeId === b.id ? 'border-accent text-text-primary' : 'border-transparent text-text-muted hover:text-text-secondary')}
                      >
                        {b.title}
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            </nav>
          )}

          <div className="min-w-0 max-w-3xl">
            {!caseStudy ? (
              <div>
                <p className="mb-4 text-lg leading-relaxed text-text-secondary">{project.summary}</p>
                <p className="text-sm text-text-muted">The full write-up for this project is still being written.</p>
              </div>
            ) : (
              <div className="space-y-16">
                <section id="summary" className="scroll-mt-28">
                  <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-accent">Summary</p>
                  <p className="border-l-2 border-accent pl-6 text-xl leading-relaxed text-text-primary sm:text-2xl sm:leading-relaxed">{caseStudy.executiveSummary}</p>
                </section>
                {blocks.map((block) => (
                  <Reveal key={block.id}>
                    <section id={block.id} className="scroll-mt-28">
                      <h2 className="mb-6 text-2xl font-medium tracking-tight text-text-primary sm:text-3xl">{block.title}</h2>
                      <BlockBody block={block} />
                    </section>
                  </Reveal>
                ))}
              </div>
            )}

            {relatedNotes.length > 0 && (
              <div className="mt-16 border-t border-border pt-10">
                <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">Related field notes</p>
                <ul className="space-y-3">
                  {relatedNotes.map((note) => (
                    <li key={note.slug}>
                      <Link to={ROUTES.researchArticle(note.slug)} className="inline-flex items-center gap-2 text-text-primary transition hover:text-accent">
                        {note.title} <ArrowUpRight className="size-4 text-text-muted" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Container>
      </section>

      {/* Next project */}
      {next && (
        <section className="border-t border-border">
          <Container>
            <Link to={ROUTES.project(next.slug)} className="group flex flex-col gap-4 py-14 md:flex-row md:items-end md:justify-between md:py-20">
              <div>
                <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">Next project</p>
                <p className="max-w-3xl text-3xl font-medium leading-tight tracking-tight text-text-primary transition-colors group-hover:text-accent sm:text-5xl">{next.title}</p>
              </div>
              <span className="inline-flex items-center gap-2 text-sm text-accent">
                Read it <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          </Container>
        </section>
      )}
    </>
  )
}
