// React Bits–style free components (implemented locally, MIT-style patterns:
// Count Up, Gradient Text, Spotlight Card) + anime.js scroll motion.
import { useEffect, useRef, type ReactNode, type MouseEvent } from 'react'
import { animate, stagger, onScroll } from 'animejs'

export function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const obj = { v: 0 }
    const a = animate(obj, {
      v: to, duration: 1200, ease: 'outExpo',
      onUpdate: () => { if (ref.current) ref.current.textContent = String(Math.round(obj.v)) },
    })
    return () => { a.revert() }
  }, [to])
  return <span ref={ref}>0</span>
}

export function GradientText({ children }: { children: ReactNode }) {
  return <span className="neu-gradient-text">{children}</span>
}

export function SpotlightCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const onMove = (e: MouseEvent) => {
    const el = ref.current; if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - r.left}px`)
    el.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  return (
    <div ref={ref} onMouseMove={onMove} className={`neu-spotlight ${className}`}>
      {children}
    </div>
  )
}

/** anime.js scroll-triggered reveal for elements with [data-reveal] inside root. */
export function useScrollMotion(rootRef: React.RefObject<HTMLElement | null>, deps: unknown[] = []) {
  useEffect(() => {
    const root = rootRef.current; if (!root) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const els = root.querySelectorAll('[data-reveal]')
    const animations: ReturnType<typeof animate>[] = []
    els.forEach((el) => {
      animations.push(
        animate(el, {
          opacity: [0, 1], translateY: [28, 0], duration: 750, ease: 'outExpo',
          autoplay: onScroll({ target: el, enter: 'bottom-=40 top', sync: false }),
        }),
      )
    })
    // Stagger the stat cards in on first view
    const cards = root.querySelectorAll('[data-reveal-card]')
    if (cards.length) {
      animations.push(
        animate(cards, {
          opacity: [0, 1], translateY: [24, 0], scale: [0.97, 1],
          delay: stagger(90), duration: 700, ease: 'outExpo',
          autoplay: onScroll({ target: cards[0], enter: 'bottom-=40 top', sync: false }),
        }),
      )
    }
    return () => animations.forEach((a) => a.revert())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
