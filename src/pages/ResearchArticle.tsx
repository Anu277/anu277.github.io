import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { Container } from '@/components/layout/Container'
import { cn } from '@/lib/cn'
import { scrollToElement } from '@/lib/lenis'
import { ROUTES } from '@/constants/routes'
import { RESEARCH_NOTE_BODIES, RESEARCH_NOTES } from '@/data/research'
import { orderedNotes, projectFor } from '@/data/research/groups'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { noteMeta } from '@/constants/pageMeta'
import { useActiveSection } from '@/hooks/useActiveSection'

const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

/** Thin orange bar under the navbar that fills as the article is read. */
function ReadingProgress({ targetRef }: { targetRef: RefObject<HTMLElement | null> }) {
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const el = targetRef.current
      const bar = barRef.current
      if (!el || !bar) return
      const rect = el.getBoundingClientRect()
      const total = rect.height - window.innerHeight * 0.6
      const progress = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 1
      bar.style.transform = `scaleX(${progress})`
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [targetRef])

  return (
    <div className="pointer-events-none fixed inset-x-0 top-16 z-40 h-0.5 bg-border/60" aria-hidden="true">
      <div ref={barRef} className="h-full origin-left bg-accent" style={{ transform: 'scaleX(0)' }} />
    </div>
  )
}

export function ResearchArticle() {
  const { slug } = useParams<{ slug: string }>()
  const note = RESEARCH_NOTES.find((n) => n.slug === slug)
  const sections = slug ? RESEARCH_NOTE_BODIES[slug] : undefined
  const articleRef = useRef<HTMLElement>(null)

  const meta = note ? noteMeta(note) : undefined
  useDocumentMeta(meta?.title ?? 'Article not found', meta?.description)

  const toc = useMemo(() => (sections ?? []).map((s) => ({ id: slugify(s.heading), title: s.heading })), [sections])
  const ids = useMemo(() => toc.map((t) => t.id), [toc])
  const activeId = useActiveSection(ids)

  if (!note || !sections) return <Navigate to={ROUTES.research} replace />

  const project = projectFor(note)
  const order = orderedNotes()
  const next = order[(order.findIndex((n) => n.slug === note.slug) + 1) % order.length]

  const jump = (id: string) => {
    const el = document.getElementById(id)
    if (el) scrollToElement(el, -110)
  }

  return (
    <>
      <ReadingProgress targetRef={articleRef} />

      {/* Header */}
      <section className="border-b border-border">
        <Container className="py-12 md:py-16">
          <Link to={ROUTES.research} className="mb-10 inline-flex items-center gap-2 text-sm text-text-muted transition hover:text-text-primary">
            <ArrowLeft className="size-4" /> All experiments
          </Link>
          <p className="section-kicker">{project ? `Experiment · ${project.title}` : 'Experiment'}</p>
          <h1 className="mb-6 max-w-4xl text-4xl font-semibold leading-[1.06] tracking-[-0.045em] text-text-primary text-balance sm:text-6xl">{note.title}</h1>
          <p className="mb-8 max-w-[62ch] text-lg leading-relaxed text-text-secondary sm:text-xl">{note.summary}</p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-text-muted">
            <span>{note.date}</span>
            <span aria-hidden="true">·</span>
            <span>{note.readingTime} read</span>
            <span aria-hidden="true">·</span>
            <span>{sections.length} sections</span>
          </p>
        </Container>
      </section>

      {/* Body */}
      <section ref={articleRef} className="py-14 md:py-20">
        <Container className="grid gap-12 lg:grid-cols-[13rem_1fr] lg:gap-20">
          <nav className="hidden lg:block" aria-label="On this page">
            <div className="sticky top-28">
              <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">On this page</p>
              <ol className="space-y-1 border-l border-border">
                {toc.map((t) => (
                  <li key={t.id}>
                    <button
                      type="button"
                      onClick={() => jump(t.id)}
                      className={cn('-ml-px block border-l py-1.5 pl-4 text-left text-sm leading-snug transition-colors', activeId === t.id ? 'border-accent text-text-primary' : 'border-transparent text-text-muted hover:text-text-secondary')}
                    >
                      {t.title}
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </nav>

          <article className="min-w-0 max-w-[70ch] space-y-14">
            {sections.map((section, i) => (
              <section key={section.heading} id={toc[i].id} className="scroll-mt-28">
                <h2 className="mb-5 text-2xl font-medium tracking-tight text-text-primary sm:text-[1.75rem]">{section.heading}</h2>
                <div className="space-y-5">
                  {section.paragraphs.map((paragraph, j) => (
                    <p key={j} className="text-[1.0625rem] leading-[1.8] text-text-secondary">{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}

            {project && (
              <Link to={ROUTES.project(project.slug)} className="group block border border-border p-6 transition-colors hover:border-accent sm:p-8">
                <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">This came from</p>
                <p className="mb-2 flex items-center gap-2 text-xl font-medium tracking-tight text-text-primary group-hover:text-accent">
                  {project.title} <ArrowUpRight className="size-4 text-text-muted group-hover:text-accent" />
                </p>
                <p className="line-clamp-3 leading-relaxed text-text-secondary">{project.summary}</p>
              </Link>
            )}
          </article>
        </Container>
      </section>

      {/* Next note */}
      {next && next.slug !== note.slug && (
        <section className="border-t border-border">
          <Container>
            <Link to={ROUTES.researchArticle(next.slug)} className="group flex flex-col gap-4 py-14 md:flex-row md:items-end md:justify-between md:py-20">
              <div>
                <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">Next experiment</p>
                <p className="max-w-3xl text-3xl font-medium leading-tight tracking-tight text-text-primary transition-colors group-hover:text-accent sm:text-5xl">{next.title}</p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-2 text-sm text-accent">
                {next.readingTime} read <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          </Container>
        </section>
      )}
    </>
  )
}
