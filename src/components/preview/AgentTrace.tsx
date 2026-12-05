import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Container } from '@/components/layout/Container'
import { ROUTES } from '@/constants/routes'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { cn } from '@/lib/cn'
import { useInView } from './useInView'

const NODES = ['plan', 'route', 'retrieve', 'evaluate', 'verify', 'answer'] as const
type Node = (typeof NODES)[number]

const STEPS: { node: Node; log: string; loop?: boolean }[] = [
  { node: 'plan', log: 'split the question into 3 sub-questions' },
  { node: 'route', log: 'pick semantic + BM25 keyword search' },
  { node: 'retrieve', log: 'pull candidate chunks from the paper library' },
  { node: 'evaluate', log: 'gap: no evidence on training-data scale', loop: true },
  { node: 'retrieve', log: 'follow a citation and search again', loop: true },
  { node: 'evaluate', log: 'enough evidence, no open conflicts' },
  { node: 'verify', log: 'check every claim against its source' },
  { node: 'answer', log: 'write the answer with inline citations' },
]
const LAST = STEPS.length - 1

export function AgentTrace() {
  const reducedMotion = useReducedMotion()
  const sectionRef = useRef<HTMLElement>(null)
  const inView = useInView(sectionRef, 0.3)
  const [step, setStep] = useState(reducedMotion ? LAST : -1)

  useEffect(() => {
    if (!inView || reducedMotion) return
    const timer = window.setTimeout(() => setStep((s) => (s >= LAST ? -1 : s + 1)), step >= LAST ? 6000 : step < 0 ? 600 : 1100)
    return () => window.clearTimeout(timer)
  }, [inView, step, reducedMotion])

  const active = step >= 0 ? STEPS[step] : null
  const visited = new Set(STEPS.slice(0, step + 1).map((s) => s.node))
  const looping = active?.loop ?? false
  const done = step >= LAST

  return (
    <section ref={sectionRef} className="border-b border-border py-20 md:py-28">
      <Container>
        <div className="mb-12">
          <p className="section-kicker">My project · PaperTail</p>
          <h2 className="max-w-3xl text-3xl font-medium tracking-tight sm:text-5xl">I built PaperTail, a research assistant that checks its own answers.</h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-text-secondary">
            You ask PaperTail a question about scientific papers. Instead of grabbing the first matching paragraphs, it plans a search, reads the evidence, goes back for more when something is missing, and only answers once every claim has a source. Here is one question going through it, step by step.
          </p>
          <Link to={ROUTES.project('paper-tail')} className="mt-6 inline-flex items-center gap-1.5 text-sm text-accent hover:text-accent-hover">Case study <ArrowRight className="size-4" /></Link>
        </div>

        <div className="grid border border-border lg:grid-cols-[1fr_1.3fr]">
          {/* Question and answer */}
          <div className="flex flex-col gap-6 border-b border-border p-6 sm:p-8 lg:border-b-0 lg:border-r">
            <div>
              <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.16em] text-text-muted">Question</p>
              <p className="text-xl leading-snug text-text-primary">Do vision transformers need more training data than CNNs?</p>
            </div>
            <div className={cn('mt-auto border-t border-border pt-6 transition-all duration-500', done ? 'opacity-100' : 'translate-y-2 opacity-0')}>
              <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.16em] text-accent">Answer · verified</p>
              <p className="mb-4 text-sm leading-relaxed text-text-secondary">
                Generally yes. Without large-scale pre-training, ViTs trail CNNs, which have stronger built-in image priors <sup className="text-accent">[1]</sup>. With heavy augmentation and distillation, the gap narrows <sup className="text-accent">[2]</sup>.
              </p>
              <ol className="space-y-1 font-mono text-[11px] text-text-muted">
                <li>[1] Dosovitskiy et al., 2020 · An Image is Worth 16x16 Words</li>
                <li>[2] Touvron et al., 2021 · Training data-efficient image transformers</li>
              </ol>
            </div>
          </div>

          {/* Agent graph and trace */}
          <div className="p-6 sm:p-8">
            <div className="mb-8 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {NODES.map((node) => {
                const isActive = active?.node === node
                return (
                  <div
                    key={node}
                    className={cn(
                      'relative border px-2 py-3 text-center font-mono text-[11px] transition-colors duration-300',
                      isActive ? 'border-accent bg-accent text-background' : visited.has(node) ? 'border-accent/40 text-text-primary' : 'border-border text-text-muted',
                    )}
                  >
                    {node}
                  </div>
                )
              })}
            </div>
            <p className={cn('-mt-5 mb-6 font-mono text-[11px] transition-colors', looping ? 'text-accent' : 'text-text-muted/50')}>
              ↺ evaluate → retrieve when evidence is missing
            </p>

            <ol className="space-y-2 font-mono text-xs" aria-live="polite">
              {STEPS.map((s, i) => (
                <li key={i} className={cn('grid grid-cols-[5.5rem_1fr] gap-3 transition-opacity duration-300', i <= step ? 'opacity-100' : 'opacity-0')}>
                  <span className={i === step ? 'text-accent' : 'text-text-muted'}>{s.node}</span>
                  <span className={i === step ? 'text-text-primary' : 'text-text-secondary'}>{s.log}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="mt-px grid gap-px border border-t-0 border-border bg-border sm:grid-cols-3">
          {[
            ['8 / 8', 'citation checks passed'],
            ['100%', 'precision and recall on 8 benchmark cases'],
            ['17.4 s', 'median end-to-end latency (P50)'],
          ].map(([value, label]) => (
            <div key={label} className="bg-background p-6">
              <p className="mb-1 text-3xl font-semibold tracking-tight text-text-primary">{value}</p>
              <p className="text-sm text-text-secondary">{label}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 font-mono text-[11px] text-text-muted">Animated example of how PaperTail works. The numbers above are from its real evaluation runs.</p>
      </Container>
    </section>
  )
}
