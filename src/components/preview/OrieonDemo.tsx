import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Play, WifiOff } from 'lucide-react'
import { Container } from '@/components/layout/Container'
import { ROUTES } from '@/constants/routes'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { cn } from '@/lib/cn'
import { useInView } from './useInView'

const DURATION = 360
const SEGMENTS = [
  { t: 3, text: 'Welcome back. Today: how a transformer actually reads a sentence.' },
  { t: 47, text: 'First, every word becomes a vector, a list of numbers.' },
  { t: 118, text: 'Those vectors pass through layer after layer of the model.' },
  { t: 252, text: 'Attention is a weighted lookup: each token asks which others matter.' },
  { t: 330, text: "That's it for today. See you in the next one." },
]
const QUESTION = 'Where do they explain attention?'
const ANSWER_AT = 252

type Status = 'idle' | 'typing' | 'searching' | 'answered' | 'jumped'

function formatTime(seconds: number) {
  const s = Math.floor(seconds)
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

export function OrieonDemo() {
  const reducedMotion = useReducedMotion()
  const sectionRef = useRef<HTMLElement>(null)
  const inView = useInView(sectionRef, 0.3)

  const [time, setTime] = useState(reducedMotion ? ANSWER_AT + 4 : 0)
  const [typedChars, setTypedChars] = useState(reducedMotion ? QUESTION.length : 0)
  const [status, setStatus] = useState<Status>(reducedMotion ? 'jumped' : 'idle')
  const running = inView && !reducedMotion

  // Video playback: 6 seconds of video per real second.
  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => setTime((t) => (t + 0.6 >= DURATION ? 0 : t + 0.6)), 100)
    return () => window.clearInterval(timer)
  }, [running])

  // Scripted chat: type the question, search, answer, jump, then loop.
  useEffect(() => {
    if (!running) return
    let timer = 0
    if (status === 'idle') timer = window.setTimeout(() => setStatus('typing'), 2200)
    if (status === 'typing') {
      if (typedChars < QUESTION.length) timer = window.setTimeout(() => setTypedChars((n) => n + 1), 45)
      else timer = window.setTimeout(() => setStatus('searching'), 300)
    }
    if (status === 'searching') timer = window.setTimeout(() => setStatus('answered'), 1100)
    if (status === 'answered') timer = window.setTimeout(() => jump(), 1600)
    if (status === 'jumped') {
      timer = window.setTimeout(() => {
        setTime(0)
        setTypedChars(0)
        setStatus('idle')
      }, 7000)
    }
    return () => window.clearTimeout(timer)
  }, [running, status, typedChars])

  function jump() {
    setTime(ANSWER_AT)
    setStatus('jumped')
  }

  const segment = [...SEGMENTS].reverse().find((s) => s.t <= time)
  const words = segment ? segment.text.split(' ') : []
  const shownWords = segment ? Math.min(words.length, Math.floor((time - segment.t) * 1.6) + 1) : 0
  const answered = status === 'answered' || status === 'jumped'

  return (
    <section ref={sectionRef} className="border-b border-border py-20 md:py-28">
      <Container>
        <div className="mb-12">
          <p className="section-kicker">My product · Orieon</p>
          <h2 className="max-w-3xl text-3xl font-medium tracking-tight sm:text-5xl">I built Orieon, a video player that understands what it plays.</h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-text-secondary">
            Orieon is a Windows app I designed, built and launched on my own. It transcribes and translates any video, lets you search inside it, and answers questions about it. Everything runs on your own computer, with no internet connection needed.
          </p>
          <div className="mt-6 flex items-center gap-5 text-sm">
            <a href="https://orieon.in/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-accent hover:text-accent-hover">orieon.in <ArrowUpRight className="size-4" /></a>
            <Link to={ROUTES.project('orieon')} className="inline-flex items-center gap-1.5 text-text-secondary hover:text-accent">Case study <ArrowRight className="size-4" /></Link>
          </div>
        </div>

        <div className="grid border border-border lg:grid-cols-[1.4fr_1fr]">
          {/* Player */}
          <div className="border-b border-border p-4 sm:p-6 lg:border-b-0 lg:border-r">
            <div className="pv-scene relative aspect-video overflow-hidden">
              <div className="absolute left-3 top-3 flex items-center gap-1.5 bg-background/70 px-2 py-1 font-mono text-[10px] text-text-secondary">
                <WifiOff className="size-3" /> works offline
              </div>
              <div className="absolute inset-0 grid place-items-center">
                <div className="grid size-14 place-items-center rounded-full border border-white/15 bg-background/40">
                  <Play className="ml-0.5 size-5 text-text-primary" fill="currentColor" />
                </div>
              </div>
              <div className="absolute inset-x-4 bottom-4 flex justify-center">
                {segment && (
                  <p key={segment.t} className="bg-background/80 px-3 py-1.5 text-center text-sm leading-snug text-text-primary sm:text-base">
                    {words.slice(0, shownWords).join(' ')}
                  </p>
                )}
              </div>
            </div>

            {/* Timeline */}
            <div className="mt-4 flex items-center gap-3 font-mono text-[11px] text-text-muted">
              <span className="tabular-nums">{formatTime(time)}</span>
              <div className="relative h-1.5 flex-1 bg-surface-elevated">
                <div className="absolute inset-y-0 left-0 bg-text-secondary" style={{ width: `${(time / DURATION) * 100}%` }} />
                {SEGMENTS.map((s) => (
                  <span
                    key={s.t}
                    className={cn('absolute -top-1 h-3.5 w-px', s.t === ANSWER_AT && answered ? 'bg-accent' : 'bg-text-muted/60')}
                    style={{ left: `${(s.t / DURATION) * 100}%` }}
                  />
                ))}
              </div>
              <span>{formatTime(DURATION)}</span>
            </div>
          </div>

          {/* Chat */}
          <div className="flex flex-col p-4 sm:p-6">
            <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.16em] text-text-muted">Ask this video</p>
            <div className="flex flex-1 flex-col gap-4">
              <div className={cn('self-end max-w-[85%] bg-surface-elevated px-4 py-2.5 text-sm text-text-primary transition-opacity', typedChars === 0 && 'opacity-0')}>
                {QUESTION.slice(0, typedChars)}
                {status === 'typing' && <span className="pv-caret" />}
              </div>
              {status === 'searching' && (
                <p className="font-mono text-xs text-text-muted">searching transcript locally…</p>
              )}
              {answered && (
                <div className="max-w-[92%] border-l-2 border-accent pl-4 text-sm leading-relaxed text-text-secondary">
                  At{' '}
                  <button type="button" onClick={jump} className="bg-accent/15 px-1.5 py-0.5 font-mono text-xs text-accent hover:bg-accent/25">
                    {formatTime(ANSWER_AT)}
                  </button>{' '}
                  the speaker describes attention as a weighted lookup, where each token asks which others matter.
                </div>
              )}
            </div>
            <div className="mt-6 flex flex-wrap gap-2 border-t border-border pt-5">
              {['whisper.cpp transcription', '14+ languages', 'semantic search', 'llama.cpp chat'].map((feature) => (
                <span key={feature} className="border border-border px-2.5 py-1 font-mono text-[11px] text-text-secondary">{feature}</span>
              ))}
            </div>
          </div>
        </div>
        <p className="mt-3 font-mono text-[11px] text-text-muted">Animated example of Orieon's live subtitles and video chat.</p>
      </Container>
    </section>
  )
}
