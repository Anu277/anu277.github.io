import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, RotateCcw } from 'lucide-react'
import { Container } from '@/components/layout/Container'
import { ROUTES } from '@/constants/routes'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { cn } from '@/lib/cn'
import { useInView } from './useInView'

const SLOWDOWN = 12 // 1 ms of real latency is shown as 12 ms on screen
const LANES = [
  { name: 'Before · standard PyTorch', ms: 211.9, fast: false },
  { name: 'After · my TensorRT + DeepStream pipeline', ms: 28.9, fast: true },
]
const MAX_MS = LANES[0].ms

function useCountUp(active: boolean, from: number, to: number, duration = 1400) {
  const reducedMotion = useReducedMotion()
  const [value, setValue] = useState(reducedMotion ? to : from)

  useEffect(() => {
    if (!active || reducedMotion) {
      if (reducedMotion) setValue(to)
      return
    }
    let raf = 0
    const start = performance.now()
    const step = (now: number) => {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(from + (to - from) * eased)
      if (progress < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [active, from, to, duration, reducedMotion])

  return value
}

function StatTile({ active, from, to, prefix = '', suffix, decimals = 0, caption, label, href }: {
  active: boolean; from: number; to: number; prefix?: string; suffix: string; decimals?: number; caption: string; label: string; href?: string
}) {
  const value = useCountUp(active, from, to)
  const content = (
    <>
      <p className="mb-2 font-mono text-xs text-text-muted">{caption}</p>
      <p className="mb-3 text-4xl font-semibold tabular-nums tracking-tight text-text-primary">{prefix}{value.toFixed(decimals)}{suffix}</p>
      <p className="text-sm leading-snug text-text-secondary">{label}</p>
      {href && <ArrowUpRight className="absolute right-5 top-5 size-4 text-text-muted transition group-hover:text-accent" />}
    </>
  )
  const className = 'group relative block bg-background p-6 transition-colors hover:bg-surface'
  return href ? <Link to={href} className={className}>{content}</Link> : <div className={className}>{content}</div>
}

export function BenchmarkRace() {
  const reducedMotion = useReducedMotion()
  const sectionRef = useRef<HTMLElement>(null)
  const inView = useInView(sectionRef, 0.3)
  const [elapsed, setElapsed] = useState(reducedMotion ? MAX_MS : 0)
  const [run, setRun] = useState(0)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    if (inView && !started) setStarted(true)
  }, [inView, started])

  useEffect(() => {
    if (!started) return
    if (reducedMotion) {
      setElapsed(MAX_MS)
      return
    }
    let raf = 0
    const start = performance.now()
    const step = (now: number) => {
      const ms = Math.min((now - start) / SLOWDOWN, MAX_MS)
      setElapsed(ms)
      if (ms < MAX_MS) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [started, run, reducedMotion])

  const finished = elapsed >= MAX_MS

  return (
    <section ref={sectionRef} className="border-b border-border py-20 md:py-28">
      <Container>
        <div className="mb-12">
          <p className="section-kicker">My work at Eizen AI · AI Engineer</p>
          <h2 className="max-w-3xl text-3xl font-medium tracking-tight sm:text-5xl">I made a video AI model run <span className="text-accent">7.2×</span> faster.</h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-text-secondary">
            At Eizen AI I built computer vision systems for Vantara, an animal rescue centre in Gujarat. One large video model (V-JEPA 2) took 212 ms to analyse each clip. I rebuilt how it runs on the GPU, with NVIDIA TensorRT and DeepStream, and brought that down to 29 ms. Here are the before and after versions racing, slowed down 12× so you can see the gap.
          </p>
        </div>

        <div className="border border-border bg-surface p-6 sm:p-10">
          <div className="space-y-8">
            {LANES.map((lane) => {
              const laneMs = Math.min(elapsed, lane.ms)
              const laneDone = elapsed >= lane.ms
              return (
                <div key={lane.name}>
                  <div className="mb-3 flex items-baseline justify-between gap-4 font-mono text-xs sm:text-sm">
                    <span className={lane.fast ? 'text-accent' : 'text-text-secondary'}>{lane.name}</span>
                    <span className={cn('tabular-nums', laneDone ? 'text-text-primary' : 'text-text-muted')}>
                      {laneMs.toFixed(1)} ms {laneDone && <span className={lane.fast ? 'text-accent' : 'text-text-muted'}>✓</span>}
                    </span>
                  </div>
                  <div className="relative h-3 bg-background">
                    <div
                      className={cn('absolute inset-y-0 left-0', lane.fast ? 'bg-accent' : 'bg-text-muted/50')}
                      style={{ width: `${(laneMs / MAX_MS) * 100}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-10 flex flex-wrap items-end justify-between gap-6 border-t border-border pt-8">
            <div className={cn('transition-all duration-500', finished ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0')}>
              <p className="text-6xl font-semibold tracking-[-0.04em] text-text-primary sm:text-8xl">7.2<span className="text-accent">×</span></p>
              <p className="mt-2 text-sm text-text-secondary">faster inference · 39% less GPU memory</p>
            </div>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => { setElapsed(0); setRun((n) => n + 1); setStarted(true) }}
                className="inline-flex items-center gap-2 font-mono text-xs text-text-muted transition hover:text-accent"
              >
                <RotateCcw className="size-3.5" /> run again
              </button>
              <Link to={ROUTES.project('deepstream-tensorrt-optimization')} className="inline-flex items-center gap-1.5 text-sm text-accent hover:text-accent-hover">
                How I did it <ArrowUpRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>

        <p className="mb-4 mt-14 text-sm text-text-secondary">Other results from the same job:</p>
        <div className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          <StatTile active={inView} from={83} to={92} suffix="%" caption="leopard detection" label="Accuracy of the leopard detector, up from 83%. I had AI pre-label the training images, with people checking samples." href={ROUTES.project('leopard-auto-annotation-pipeline')} />
          <StatTile active={inView} from={67} to={20} suffix=" ms" caption="live camera pipeline" label="Time to process each video frame, down from 67 ms, after I merged two services into one." />
          <StatTile active={inView} from={0} to={70} prefix="−" suffix="%" caption="annotation tool" label="Less time spent labeling images, using an annotation tool I built that pre-labels them for you." href={ROUTES.project('ai-annotation-platform')} />
          <StatTile active={inView} from={0} to={75.5} decimals={1} suffix="%" caption="bear behaviour" label="Accuracy at recognising 5 bear behaviours from camera footage." href={ROUTES.project('bear-behavior-recognition')} />
        </div>
      </Container>
    </section>
  )
}
