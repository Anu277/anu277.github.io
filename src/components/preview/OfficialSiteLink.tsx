import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { cn } from '@/lib/cn'
import { useInView } from './useInView'

const HOLD_MS = 2200 // how long the orange block stays before shrinking

/**
 * Starts as an orange block ("For more details, visit the official site"),
 * then shrinks into the plain orange "orieon.in" link once it scrolls into view.
 */
export function OfficialSiteLink({ href, label }: { href: string; label: string }) {
  const reducedMotion = useReducedMotion()
  const linkRef = useRef<HTMLAnchorElement>(null)
  const introRef = useRef<HTMLSpanElement>(null)
  const finalRef = useRef<HTMLSpanElement>(null)
  const inView = useInView(linkRef, 0.9)
  const [settled, setSettled] = useState(reducedMotion)
  const [widths, setWidths] = useState({ intro: 0, final: 0 })

  useLayoutEffect(() => {
    const measure = () => setWidths({ intro: introRef.current?.offsetWidth ?? 0, final: finalRef.current?.offsetWidth ?? 0 })
    measure()
    document.fonts?.ready.then(measure)
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  useEffect(() => {
    if (!inView || settled) return
    const timer = window.setTimeout(() => setSettled(true), HOLD_MS)
    return () => window.clearTimeout(timer)
  }, [inView, settled])

  const width = settled ? widths.final : widths.intro

  return (
    <a
      ref={linkRef}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label}, official site`}
      className={cn(
        'relative inline-block h-9 overflow-hidden transition-[width,background-color] duration-700 ease-[cubic-bezier(0.65,0,0.35,1)]',
        settled ? 'bg-transparent' : 'bg-accent',
      )}
      style={{ width: width || undefined }}
    >
      <span
        ref={introRef}
        aria-hidden="true"
        className={cn(
          'absolute left-0 top-0 flex h-full items-center gap-1.5 whitespace-nowrap px-4 font-medium text-background transition-all duration-300',
          settled ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100',
        )}
      >
        For more details, visit the official site <ArrowUpRight className="size-4" />
      </span>
      <span
        ref={finalRef}
        aria-hidden="true"
        className={cn(
          'absolute left-0 top-0 flex h-full items-center gap-1.5 whitespace-nowrap text-accent transition-all duration-500 hover:text-accent-hover',
          settled ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0',
        )}
      >
        {label} <ArrowUpRight className="size-4" />
      </span>
    </a>
  )
}
