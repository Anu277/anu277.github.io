import { useEffect, useState, type RefObject } from 'react'

/** True while the element is at least `threshold` visible in the viewport. */
export function useInView(ref: RefObject<Element | null>, threshold = 0.35) {
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold })
    observer.observe(node)
    return () => observer.disconnect()
  }, [ref, threshold])

  return inView
}

/** True on devices whose primary pointer is a mouse or trackpad. */
export function hasFinePointer() {
  return typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches
}
