import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { useGSAP } from '@gsap/react'
import { gsap } from '@/lib/gsap'
import { Container } from '@/components/layout/Container'
import { ROUTES } from '@/constants/routes'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const THEN = [
  { title: 'Bear behavior recognition', note: 'V-JEPA 2.1 probe, on Jetson', slug: 'bear-behavior-recognition' },
  { title: 'Leopard auto-annotation', note: 'accuracy 83% → 92%', slug: 'leopard-auto-annotation-pipeline' },
  { title: 'DeepStream & TensorRT', note: '7.2× faster inference', slug: 'deepstream-tensorrt-optimization' },
  { title: 'Procurement verification', note: 'YOLOv8-OBB on Raspberry Pi', slug: 'kitchen-procurement-verification' },
]
const NOW = [
  { title: 'PaperTail', note: 'agentic RAG over research papers', slug: 'paper-tail' },
  { title: 'Orieon', note: 'local LLM + Whisper, fully offline', slug: 'orieon' },
  { title: 'Faqit', note: 'AI interview drills on Claude, Gemini, Groq', slug: 'faqit' },
  { title: 'Production RAG platform', note: 'document-grounded chat with LangChain', slug: 'production-rag-platform' },
]

function Column({ kicker, title, items }: { kicker: string; title: string; items: typeof THEN }) {
  return (
    <div>
      <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-text-muted">{kicker}</p>
      <h3 className="mb-6 text-2xl font-medium tracking-tight">{title}</h3>
      <ul className="border-t border-border">
        {items.map((item) => (
          <li key={item.slug}>
            <Link to={ROUTES.project(item.slug)} className="group flex items-center justify-between gap-4 border-b border-border py-4">
              <span>
                <span className="block text-text-primary transition group-hover:text-accent">{item.title}</span>
                <span className="block font-mono text-xs text-text-muted">{item.note}</span>
              </span>
              <ArrowUpRight className="size-4 shrink-0 text-text-muted transition group-hover:text-accent" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function ThenNow() {
  const ref = useRef<HTMLElement>(null)
  const reducedMotion = useReducedMotion()

  useGSAP(
    () => {
      if (reducedMotion) return
      gsap.fromTo('[data-line]', { scaleX: 0 }, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top 75%', end: 'center 45%', scrub: true },
      })
      gsap.fromTo('[data-dot]', { left: '0%' }, {
        left: '100%',
        ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top 75%', end: 'center 45%', scrub: true },
      })
    },
    { scope: ref, dependencies: [reducedMotion] },
  )

  return (
    <section ref={ref} className="border-b border-border py-20 md:py-28">
      <Container>
        <p className="section-kicker">The path</p>
        <h2 className="mb-12 max-w-3xl text-3xl font-medium tracking-tight sm:text-5xl">I learned AI by making cameras see. <span className="text-text-muted">Now I build what comes after.</span></h2>

        <div className="relative mb-12 h-px bg-border" aria-hidden="true">
          <div data-line className="absolute inset-0 origin-left bg-accent" />
          <span data-dot className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_16px_var(--color-accent)]" style={{ left: reducedMotion ? '100%' : '0%' }} />
          <span className="absolute -top-6 left-0 font-mono text-[11px] text-text-muted">computer vision</span>
          <span className="absolute -top-6 right-0 font-mono text-[11px] text-accent">ai engineering</span>
        </div>

        <div className="grid gap-12 md:grid-cols-2 md:gap-16">
          <Column kicker="Where I come from · Eizen AI" title="Computer vision in production" items={THEN} />
          <Column kicker="What I build now" title="LLM agents and local AI" items={NOW} />
        </div>
      </Container>
    </section>
  )
}
