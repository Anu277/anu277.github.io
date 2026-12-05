import { useEffect, useRef, type RefObject } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const CELL = 64 // grid cell size in CSS px
const RADIUS = 230 // how far the raised ring reaches from the cursor
const RAISE = 11 // max height of a raised block
const SINK = 9 // depth of the pressed block

/**
 * Flat grid background. The cell under the cursor sinks like it was pressed,
 * cells within RADIUS rise into raised blocks, everything else stays flat.
 */
export function PressureGrid({ areaRef }: { areaRef: RefObject<HTMLElement | null> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    const area = areaRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !area || !ctx) return

    let width = 0
    let height = 0
    let cols = 0
    let rows = 0
    let heights = new Float32Array(0)
    let raf = 0
    let running = false
    const pointer = { x: 0, y: 0, active: false }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = area.clientWidth
      height = area.clientHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cols = Math.ceil(width / CELL) + 1
      rows = Math.ceil(height / CELL) + 1
      heights = new Float32Array(cols * rows)
      draw()
    }

    const targetFor = (c: number, r: number) => {
      if (!pointer.active) return 0
      if (c === Math.floor(pointer.x / CELL) && r === Math.floor(pointer.y / CELL)) return -SINK
      const d = Math.hypot((c + 0.5) * CELL - pointer.x, (r + 0.5) * CELL - pointer.y)
      return d < RADIUS ? RAISE * Math.sin((Math.PI * d) / RADIUS) : 0
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)

      // Flat grid lines everywhere.
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)'
      ctx.lineWidth = 1
      ctx.beginPath()
      for (let x = 0; x <= width; x += CELL) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, height) }
      for (let y = 0; y <= height; y += CELL) { ctx.moveTo(0, y + 0.5); ctx.lineTo(width, y + 0.5) }
      ctx.stroke()

      // Blocks, top row first so lower (nearer) blocks overlap the ones above.
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const h = heights[r * cols + c]
          if (Math.abs(h) < 0.25) continue
          const x = c * CELL
          const y = r * CELL

          if (h > 0) {
            const k = h / RAISE
            // Front face
            ctx.fillStyle = '#040404'
            ctx.fillRect(x, y + CELL - h, CELL, h)
            // Top face
            const shade = Math.round(10 + 12 * k)
            ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade})`
            ctx.fillRect(x, y - h, CELL, CELL)
            ctx.strokeStyle = `rgba(255, 255, 255, ${0.05 + 0.08 * k})`
            ctx.strokeRect(x + 0.5, y - h + 0.5, CELL - 1, CELL - 1)
            // Lit top edge
            ctx.fillStyle = `rgba(255, 255, 255, ${0.06 * k})`
            ctx.fillRect(x, y - h, CELL, 1)
          } else {
            const s = -h
            const k = s / SINK
            ctx.fillStyle = '#050505'
            ctx.fillRect(x, y, CELL, CELL)
            // Inner shadow from the walls above and to the left
            ctx.fillStyle = `rgba(0, 0, 0, ${0.7 * k})`
            ctx.fillRect(x, y, CELL, s)
            ctx.fillRect(x, y, s * 0.6, CELL)
            ctx.strokeStyle = `rgba(255, 106, 0, ${0.45 * k})`
            ctx.strokeRect(x + 0.5, y + 0.5, CELL - 1, CELL - 1)
          }
        }
      }
    }

    const tick = () => {
      let moving = false
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c
          const target = targetFor(c, r)
          const next = heights[i] + (target - heights[i]) * 0.16
          if (Math.abs(next - target) > 0.05) moving = true
          heights[i] = Math.abs(next - target) > 0.05 ? next : target
        }
      }
      draw()
      if (moving || pointer.active) raf = requestAnimationFrame(tick)
      else running = false
    }

    const start = () => {
      if (running) return
      running = true
      raf = requestAnimationFrame(tick)
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const rect = area.getBoundingClientRect()
      pointer.x = event.clientX - rect.left
      pointer.y = event.clientY - rect.top
      pointer.active = true
      start()
    }
    const onLeave = () => {
      pointer.active = false
      start()
    }

    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(area)
    if (!reducedMotion) {
      area.addEventListener('pointermove', onMove)
      area.addEventListener('pointerleave', onLeave)
    }

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      area.removeEventListener('pointermove', onMove)
      area.removeEventListener('pointerleave', onLeave)
    }
  }, [areaRef, reducedMotion])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{ maskImage: 'radial-gradient(ellipse at 50% 45%, #000 35%, transparent 85%)', WebkitMaskImage: 'radial-gradient(ellipse at 50% 45%, #000 35%, transparent 85%)' }}
    />
  )
}
