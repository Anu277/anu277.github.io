import { useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Container } from '@/components/layout/Container'
import { PressureGrid } from '@/components/preview/PressureGrid'
import { buttonVariants } from '@/components/ui/buttonVariants'
import { cn } from '@/lib/cn'
import { ROUTES } from '@/constants/routes'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import '@/components/preview/preview.css'

const QUICK_LINKS = [
  { label: 'Projects', to: ROUTES.projects },
  { label: 'Resume', to: ROUTES.resume },
  { label: 'About', to: ROUTES.about },
  { label: 'Contact', to: ROUTES.contact },
]

export function NotFound() {
  const sectionRef = useRef<HTMLElement>(null)
  const { pathname } = useLocation()
  useDocumentMeta('Page not found')

  return (
    <section ref={sectionRef} className="relative flex min-h-[calc(100svh-4rem)] items-center overflow-hidden">
      <PressureGrid areaRef={sectionRef} />

      <Container className="relative py-20">
        <div className="grid items-center gap-14 lg:grid-cols-[auto_1fr] lg:gap-20">
          {/* 404 inside the logo's corner brackets */}
          <div className="pv-frame relative w-fit px-8 py-4 sm:px-12 sm:py-6" aria-hidden="true">
            <span className="pv-bracket-lg tl" /><span className="pv-bracket-lg tr" />
            <span className="pv-bracket-lg bl" /><span className="pv-bracket-lg br" />
            <span className="block text-[7rem] font-semibold leading-none tracking-[-0.06em] text-text-primary sm:text-[10rem]">404</span>
          </div>

          <div className="max-w-xl">
            <h1 className="mb-5 text-4xl font-semibold leading-[1.05] tracking-[-0.04em] text-text-primary sm:text-5xl">
              This page doesn&apos;t exist.
            </h1>
            <p className="mb-6 text-lg leading-relaxed text-text-secondary">
              Maybe it moved, or the link has a typo. Either way, your coffee&apos;s still warm. Let&apos;s get you somewhere useful.
            </p>
            <p className="mb-9 inline-block max-w-full truncate border border-border bg-surface px-3 py-1.5 font-mono text-xs text-text-muted">
              <span className="text-accent">not found</span> anurawg.in{pathname}
            </p>

            <div className="mb-10 flex flex-wrap gap-3">
              <Link to={ROUTES.home} className={cn(buttonVariants(), 'px-6')}>Back to home <ArrowRight className="size-4" /></Link>
              <Link to={ROUTES.projects} className={cn(buttonVariants({ variant: 'outline' }), 'px-6')}>See my projects</Link>
            </div>

            <nav aria-label="Other pages" className="flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-6 text-sm">
              {QUICK_LINKS.map((link) => (
                <Link key={link.to} to={link.to} className="text-text-muted transition hover:text-accent">{link.label}</Link>
              ))}
            </nav>
          </div>
        </div>
      </Container>
    </section>
  )
}
