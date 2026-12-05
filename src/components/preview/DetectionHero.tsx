import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Container } from '@/components/layout/Container'
import { buttonVariants } from '@/components/ui/buttonVariants'
import { cn } from '@/lib/cn'
import { ROUTES } from '@/constants/routes'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { hasFinePointer } from './useInView'

const HEADLINE: { words: string[]; muted?: boolean; label: string }[] = [
  { words: ['Hola', 'amigos,'], label: 'greeting' },
  { words: ['hold', 'your', 'coffee', 'there.'], muted: true, label: 'advice' },
  { words: ["I'm", 'Anurag.'], label: 'person' },
]
const TOTAL_WORDS = HEADLINE.reduce((sum, line) => sum + line.words.length, 0)

const CONFIDENCE: Record<string, number> = {
  greeting: 0.98, advice: 0.91, person: 0.99, llm: 0.99, agent: 0.97, rag: 0.98,
  'local-ai': 0.96, cv: 0.99, jetson: 0.95, cta: 0.97,
}

function Detect({ label, index, children }: { label: string; index: number; children: ReactNode }) {
  return (
    <span data-detect={label} className="pv-detect" style={{ ['--i' as string]: index }}>
      {children}
    </span>
  )
}

export function DetectionHero() {
  const reducedMotion = useReducedMotion()
  const [typed, setTyped] = useState(reducedMotion ? TOTAL_WORDS : 0)
  const done = typed >= TOTAL_WORDS

  const sectionRef = useRef<HTMLElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const frameRef = useRef<HTMLSpanElement>(null)

  // Type the headline word by word, like a live transcript.
  useEffect(() => {
    if (reducedMotion) {
      setTyped(TOTAL_WORDS)
      return
    }
    if (done) return
    const timer = window.setTimeout(() => setTyped((count) => count + 1), typed === 0 ? 500 : 140)
    return () => window.clearTimeout(timer)
  }, [typed, done, reducedMotion])

  // Detection box that follows the cursor and locks onto [data-detect] elements.
  useEffect(() => {
    const section = sectionRef.current
    const box = boxRef.current
    const label = labelRef.current
    if (!section || !box || !label) return

    let frames = 0
    let raf = 0
    let visible = false
    let locked: Element | null = null
    let lastLabel = ''
    let jitterAt = 0
    const pointer = { x: 0, y: 0 }
    const current = { x: 0, y: 0, w: 88, h: 88 }
    const trackPointer = !reducedMotion && hasFinePointer()

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      pointer.x = event.clientX
      pointer.y = event.clientY
      locked = (event.target as Element).closest('[data-detect]')
      if (!visible) {
        current.x = pointer.x - 44
        current.y = pointer.y - 44
        visible = true
        box.style.opacity = '1'
      }
    }
    const onLeave = () => {
      visible = false
      locked = null
      box.style.opacity = '0'
    }

    const tick = (time: number) => {
      frames += 1
      if (frameRef.current) frameRef.current.textContent = String(frames).padStart(6, '0')

      if (visible) {
        let target: { x: number; y: number; w: number; h: number }
        let text: string
        if (locked) {
          const rect = locked.getBoundingClientRect()
          target = { x: rect.left - 8, y: rect.top - 6, w: rect.width + 16, h: rect.height + 12 }
          const name = locked.getAttribute('data-detect') ?? 'object'
          text = `${name} · ${(CONFIDENCE[name] ?? 0.9).toFixed(2)}`
        } else {
          target = { x: pointer.x - 44, y: pointer.y - 44, w: 88, h: 88 }
          if (time - jitterAt > 260 || !lastLabel.startsWith('visitor')) {
            jitterAt = time
            text = `visitor · ${(0.91 + Math.random() * 0.07).toFixed(2)}`
          } else {
            text = lastLabel
          }
        }
        const ease = locked ? 0.28 : 0.2
        current.x += (target.x - current.x) * ease
        current.y += (target.y - current.y) * ease
        current.w += (target.w - current.w) * ease
        current.h += (target.h - current.h) * ease
        box.style.transform = `translate3d(${current.x}px, ${current.y}px, 0)`
        box.style.width = `${current.w}px`
        box.style.height = `${current.h}px`
        if (text !== lastLabel) {
          label.textContent = text
          lastLabel = text
        }
      }
      raf = requestAnimationFrame(tick)
    }

    if (trackPointer) {
      section.addEventListener('pointermove', onMove)
      section.addEventListener('pointerleave', onLeave)
    }
    if (!reducedMotion) raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      section.removeEventListener('pointermove', onMove)
      section.removeEventListener('pointerleave', onLeave)
    }
  }, [reducedMotion])

  let wordIndex = 0

  return (
    <section ref={sectionRef} className="relative overflow-hidden border-b border-border">
      <div className="pv-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="pv-scanline pointer-events-none absolute inset-x-0 top-0 h-40" aria-hidden="true" />

      {/* Camera HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-5 hidden font-mono text-[11px] text-text-muted sm:block" aria-hidden="true">
        <Container className="flex justify-between">
          <span><span className="pv-rec mr-2 text-accent">●</span>REC · cam-01 · hyderabad</span>
          <span>model: anurag-v26 · runs offline</span>
        </Container>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-5 hidden font-mono text-[11px] text-text-muted sm:block" aria-hidden="true">
        <Container className="flex justify-end">
          <span>frame <span ref={frameRef}>000000</span> · 28.9 ms</span>
        </Container>
      </div>

      <Container className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-center py-24">
        <p className="mb-8 font-mono text-xs text-text-muted">
          {done ? (
            <><span className="text-accent">[done]</span> 3 lines transcribed · 0 network calls</>
          ) : (
            <><span className="text-accent">[00:00:0{Math.min(typed, 9)}]</span> transcribing · en · offline</>
          )}
        </p>

        <h1 className="mb-10 text-[3rem] font-semibold leading-[1.02] tracking-[-0.05em] text-text-primary sm:text-[4.6rem] lg:text-[6rem]" aria-label="Hola amigos, hold your coffee there. I'm Anurag.">
          {HEADLINE.map((line, lineIndex) => (
            <span key={line.label} className="block" aria-hidden="true">
              <span data-detect={line.label} className={cn('inline-block', line.muted && 'font-normal text-text-muted')}>
                {line.words.map((word, i) => {
                  const index = wordIndex++
                  const isLastTyped = index === typed - 1 || (lineIndex === HEADLINE.length - 1 && i === line.words.length - 1 && done)
                  return (
                    <span key={word + i}>
                      <span className={cn('transition-opacity duration-150', index < typed ? 'opacity-100' : 'opacity-0')}>{word}</span>
                      {isLastTyped && <span className="pv-caret" />}
                      {i < line.words.length - 1 && ' '}
                    </span>
                  )
                })}
              </span>
            </span>
          ))}
        </h1>

        <p className={cn('mb-10 max-w-[60ch] text-lg leading-relaxed text-text-secondary sm:text-xl', done && !reducedMotion && 'pv-scan')}>
          I build AI products on <Detect label="llm" index={0}>LLMs</Detect>: <Detect label="agent" index={1}>agentic research assistants</Detect>, <Detect label="rag" index={2}>RAG</Detect> that cites its sources, and local models that run <Detect label="local-ai" index={3}>fully offline</Detect>. My background is <Detect label="cv" index={4}>computer vision</Detect>, with detection and video models shipped to <Detect label="jetson" index={5}>edge devices</Detect> in production.
        </p>

        <div className="flex flex-wrap gap-3">
          <Link data-detect="cta" to={ROUTES.projects} className={cn(buttonVariants(), 'px-6')}>See the work <ArrowRight className="size-4" /></Link>
          <Link data-detect="cta" to={ROUTES.resume} className={cn(buttonVariants({ variant: 'outline' }), 'px-6')}>View resume</Link>
          <Link data-detect="cta" to={ROUTES.about} className={cn(buttonVariants({ variant: 'outline' }), 'px-6')}>About me</Link>
        </div>
      </Container>

      {/* The detection box itself */}
      <div
        ref={boxRef}
        className="pointer-events-none fixed left-0 top-0 z-40 border border-accent/70 opacity-0 transition-opacity duration-200"
        style={{ width: 88, height: 88 }}
        aria-hidden="true"
      >
        <span className="pv-bracket tl" /><span className="pv-bracket tr" /><span className="pv-bracket bl" /><span className="pv-bracket br" />
        <span ref={labelRef} className="absolute -top-6 left-[-1px] whitespace-nowrap bg-accent px-1.5 py-0.5 font-mono text-[10px] font-medium text-background">visitor · 0.97</span>
      </div>
    </section>
  )
}
