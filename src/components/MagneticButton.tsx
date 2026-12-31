import { motion, useReducedMotion } from 'motion/react'
import { useRef, type MouseEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'

type Props = {
  children: ReactNode
  to?: string
  href?: string
  variant?: 'primary' | 'lime' | 'ghost' | 'ink'
  className?: string
  type?: 'button' | 'submit'
  onClick?: () => void
}

const variants = {
  // Main Webshift CTA: shared header and hero button style
  primary:
    'bg-brand-gradient text-graphite shadow-[0_8px_30px_-8px_rgba(139,92,246,0.45)] hover:brightness-110 hover:shadow-[0_10px_34px_-8px_rgba(139,92,246,0.6)]',

  // Retained for existing components that explicitly use lime
  lime: 'bg-lime text-graphite hover:bg-lime-deep',

  // Secondary CTA
  ghost:
    'bg-transparent text-foam ring-1 ring-foam/25 hover:bg-white/[0.04] hover:ring-foam/55',

  // Dark CTA
  ink: 'bg-graphite text-paper hover:bg-graphite-raised',
}

export function MagneticButton({
  children,
  to,
  href,
  variant = 'lime',
  className = '',
  type = 'button',
  onClick,
}: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()

  const classes = `
    inline-flex items-center justify-center gap-2
    rounded-sm px-5 py-3
    text-sm font-medium tracking-tight
    transition-all duration-200 ease-out
    ${variants[variant]}
    ${className}
  `.trim().replace(/\s+/g, ' ')

  const onMove = (event: MouseEvent<HTMLDivElement>) => {
    if (reduce || !ref.current) return

    // Disable magnetic movement on touch devices
    if (window.matchMedia('(pointer: coarse)').matches) return

    const rect = ref.current.getBoundingClientRect()

    const x = event.clientX - (rect.left + rect.width / 2)
    const y = event.clientY - (rect.top + rect.height / 2)

    ref.current.style.transform = `translate(${x * 0.25}px, ${y * 0.3}px)`
  }

  const onLeave = () => {
    if (ref.current) {
      ref.current.style.transform = 'translate(0px, 0px)'
    }
  }

  const buttonContent = to ? (
    <Link to={to} className={classes} onClick={onClick}>
      {children}
    </Link>
  ) : href ? (
    <a href={href} className={classes} onClick={onClick}>
      {children}
    </a>
  ) : (
    <button type={type} className={classes} onClick={onClick}>
      {children}
    </button>
  )

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="inline-flex transition-transform duration-200 ease-out"
    >
      {buttonContent}
    </motion.div>
  )
}