import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Container } from '@/components/layout/Container'
import { Reveal } from '@/components/animations/Reveal'
import { cn } from '@/lib/cn'
import { ROUTES } from '@/constants/routes'
import { RESEARCH_NOTES } from '@/data/research'
import { groupedNotes, projectFor } from '@/data/research/groups'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import type { ResearchNote } from '@/types/research'

const totalMinutes = RESEARCH_NOTES.reduce((sum, n) => sum + (parseInt(n.readingTime, 10) || 0), 0)

function NoteRow({ note, index, featured }: { note: ResearchNote; index: number; featured: boolean }) {
  const project = projectFor(note)
  return (
    <li>
      <Link
        to={ROUTES.researchArticle(note.slug)}
        className={cn(
          'group relative grid gap-3 border-b border-border py-8 transition-colors sm:grid-cols-[3rem_1fr_auto] sm:gap-6',
          featured ? 'bg-accent/[0.06] px-5 sm:px-6' : 'hover:bg-surface sm:px-6',
        )}
      >
        {featured && <span className="absolute inset-y-0 left-0 w-1 bg-accent" aria-hidden="true" />}
        <span className="font-mono text-xs text-text-muted sm:pt-2">{String(index + 1).padStart(2, '0')}</span>
        <div className="min-w-0">
          {featured && <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-accent">Start here</p>}
          <h3 className={cn('mb-3 font-medium tracking-tight text-text-primary transition-colors group-hover:text-accent', featured ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl')}>
            {note.title}
          </h3>
          <p className="max-w-[68ch] leading-relaxed text-text-secondary">{note.summary}</p>
          {project && <p className="mt-4 text-sm text-text-muted">From <span className="text-text-secondary">{project.title}</span></p>}
        </div>
        <span className="flex items-center gap-2 self-start font-mono text-xs text-text-muted sm:pt-2">
          {note.readingTime} read <ArrowUpRight className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
        </span>
      </Link>
    </li>
  )
}

export function Research() {
  useDocumentMeta(
    'Experiments, Anurag Bheemani',
    'Short write-ups of real technical decisions from my projects: the problem, the options, what I picked, and what I measured.',
  )
  const groups = groupedNotes()
  let counter = 0

  return (
    <>
      <section className="border-b border-border">
        <Container className="py-16 md:py-24">
          <p className="section-kicker">Experiments</p>
          <h1 className="mb-7 max-w-4xl text-4xl font-semibold leading-[1.05] tracking-[-0.045em] text-text-primary text-balance sm:text-6xl">
            What I tried, what broke, and what I’d do again.
          </h1>
          <p className="mb-8 max-w-[62ch] text-lg leading-relaxed text-text-secondary">
            Short write-ups of real technical decisions from my projects. Each one covers the problem, the options I considered, what I picked, and what I measured. Every note links back to the project it came from.
          </p>
          <p className="font-mono text-xs text-text-muted">
            {RESEARCH_NOTES.length} notes · about {totalMinutes} minutes of reading
          </p>
        </Container>
      </section>

      <section className="py-14 md:py-20">
        <Container className="space-y-20">
          {groups.map((group) => {
            const project = projectFor(group.notes[0])
            return (
              <Reveal key={group.id}>
                <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2 className="mb-1 text-2xl font-medium tracking-tight text-text-primary sm:text-3xl">{group.label}</h2>
                    {group.intro && <p className="text-text-secondary">{group.intro}</p>}
                  </div>
                  {group.id === 'own' && project && (
                    <Link to={ROUTES.project(project.slug)} className="inline-flex items-center gap-2 text-sm text-accent hover:text-accent-hover">
                      About {project.title.split(':')[0]} <ArrowRight className="size-4" />
                    </Link>
                  )}
                </div>
                <ul className="border-t border-border">
                  {group.notes.map((note) => {
                    const index = counter++
                    return <NoteRow key={note.slug} note={note} index={index} featured={index === 0} />
                  })}
                </ul>
              </Reveal>
            )
          })}
        </Container>
      </section>
    </>
  )
}
