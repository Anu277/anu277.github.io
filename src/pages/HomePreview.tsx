import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Container } from '@/components/layout/Container'
import { Reveal } from '@/components/animations/Reveal'
import { DetectionHero } from '@/components/preview/DetectionHero'
import { BenchmarkRace } from '@/components/preview/BenchmarkRace'
import { OrieonDemo } from '@/components/preview/OrieonDemo'
import { AgentTrace } from '@/components/preview/AgentTrace'
import { ThenNow } from '@/components/preview/ThenNow'
import { ROUTES } from '@/constants/routes'
import { RESEARCH_NOTES } from '@/data/research'
import '@/components/preview/preview.css'

/** Homepage redesign, served at /preview while it is being reviewed. */
export function HomePreview() {
  // Keep the preview out of search results.
  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex'
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [])

  return (
    <>
      <DetectionHero />
      <BenchmarkRace />
      <OrieonDemo />
      <AgentTrace />
      <ThenNow />

      <section className="border-b border-border py-20 md:py-28">
        <Container>
          <Reveal className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
            <div>
              <p className="section-kicker">Field notes</p>
              <h2 className="mb-5 text-3xl font-medium tracking-tight">What I learn while building.</h2>
              <Link to={ROUTES.research} className="inline-flex items-center gap-2 text-sm text-accent">Read all notes <ArrowRight className="size-4" /></Link>
            </div>
            <div className="border-t border-border">
              {RESEARCH_NOTES.slice(0, 3).map((note, index) => (
                <Link key={note.slug} to={ROUTES.researchArticle(note.slug)} className="group grid gap-3 border-b border-border py-6 sm:grid-cols-[2rem_1fr_auto] sm:items-center">
                  <span className="font-mono text-xs text-text-muted">0{index + 1}</span>
                  <div><h3 className="mb-1 font-medium group-hover:text-accent">{note.title}</h3><p className="line-clamp-1 text-sm text-text-muted">{note.summary}</p></div>
                  <span className="text-xs text-text-muted sm:text-right">{note.readingTime}</span>
                </Link>
              ))}
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="bg-accent py-20 text-background md:py-28">
        <Container>
          <Reveal className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="mb-5 font-mono text-xs opacity-70">[end of transcript]</p>
              <h2 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight text-background sm:text-6xl">Your coffee's cold by now. <span className="opacity-60">Let's talk.</span></h2>
            </div>
            <Link to={ROUTES.contact} className="inline-flex shrink-0 items-center justify-center gap-2 border border-background bg-background px-6 py-3 text-sm font-medium text-text-primary transition hover:bg-transparent hover:text-background">
              Get in touch <ArrowUpRight className="size-4" />
            </Link>
          </Reveal>
        </Container>
      </section>
    </>
  )
}
