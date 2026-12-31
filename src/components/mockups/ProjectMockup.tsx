import type { Project } from '../../data/projects'
import { BrowserChrome, PhoneChrome } from './BrowserChrome'
import { useEffect, useRef, useState } from 'react'

/**
 * Project preview strategy:
 * - Use screenshots whenever available.
 * - Prioritize the first project's desktop screenshot.
 * - Lazy-load the remaining screenshots.
 * - Show a branded placeholder if an image fails or is unavailable.
 * - Load a live website only when no screenshot exists and the preview is hovered.
 * - Never load a live website inside the mobile mockup.
 */

function Placeholder({
  project,
  compact = false,
  hint,
}: {
  project: Project
  compact?: boolean
  hint?: string
}) {
  return (
    <div
      className="absolute inset-0 flex flex-col justify-end overflow-hidden"
      style={{
        padding: compact ? '10%' : '5%',
        background: `linear-gradient(145deg, ${project.ink} 0%, ${project.ink} 50%, ${project.accent}66 150%)`,
      }}
    >
      {/* Project accent glow */}
      <div
        aria-hidden="true"
        className="absolute -right-[15%] -top-[25%] aspect-square w-[70%] rounded-full opacity-50"
        style={{
          background: `radial-gradient(closest-side, ${project.accent}, transparent)`,
        }}
      />

      <p
        className="relative font-medium uppercase"
        style={{
          color: project.paper,
          opacity: 0.7,
          fontSize: compact ? '5cqw' : '1.3cqw',
          letterSpacing: '0.18em',
        }}
      >
        {project.industry}
      </p>

      <p
        className="relative font-display font-semibold leading-[1.02] tracking-tight"
        style={{
          color: project.paper,
          fontSize: compact ? '14cqw' : '5.2cqw',
          marginTop: compact ? '4%' : '1.2%',
        }}
      >
        {project.name}
      </p>

      {hint && !compact && (
        <p
          className="relative rounded-full border border-white/15 bg-white/10 px-[1.4cqw] py-[0.6cqw] font-medium"
          style={{
            color: project.paper,
            fontSize: '1.2cqw',
            width: 'fit-content',
            marginTop: '2%',
          }}
        >
          {hint}
        </p>
      )}
    </div>
  )
}

function ScaledFrame({
  project,
  src,
  title,
  image,
  width,
  height,
  live = false,
  compact = false,
  priority = false,
}: {
  project: Project
  src: string
  title: string
  image?: string
  width: number
  height: number
  live?: boolean
  compact?: boolean
  priority?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)

  const [scale, setScale] = useState(0)
  const [loaded, setLoaded] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)

  // Track the available frame width for responsive iframe scaling.
  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return
      setScale(entry.contentRect.width / width)
    })

    observer.observe(el)

    return () => observer.disconnect()
  }, [width])

  // Reset image error state when the project preview changes.
  useEffect(() => {
    setImageFailed(false)
  }, [image, project.slug])

  // Reset iframe loading state when it is removed.
  useEffect(() => {
    if (!live) {
      setLoaded(false)
    }
  }, [live])

  const hasImage = Boolean(image) && !imageFailed
  const showIframe = !hasImage && live && scale > 0

  return (
    <div
      ref={ref}
      className="relative w-full overflow-hidden"
      style={{
        ...(image
          ? {}
          : { aspectRatio: `${width} / ${height}` }),
        containerType: 'inline-size',
        background: project.ink,
      }}
    >
      {/* Screenshot or branded fallback */}
      {image && !imageFailed ? (
        <img
          src={image}
          alt={title}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={
            priority && !compact ? 'high' : 'auto'
          }
          decoding="async"
          onError={() => setImageFailed(true)}
          className="block h-auto w-full select-none"
          draggable={false}
        />
      ) : (
        <Placeholder
          project={project}
          compact={compact}
          hint={
            live
              ? 'Loading live preview…'
              : 'Hover for live preview'
          }
        />
      )}

      {/* Live preview fallback */}
      {showIframe && (
        <iframe
          src={src}
          title={title}
          tabIndex={-1}
          aria-hidden="true"
          sandbox="allow-scripts allow-same-origin"
          referrerPolicy="no-referrer"
          loading="eager"
          onLoad={() => setLoaded(true)}
          className={`pointer-events-none absolute left-0 top-0 border-0 transition-opacity duration-500 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            width,
            height,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        />
      )}
    </div>
  )
}

export function ProjectStage({
  project,
  priority = false,
}: {
  project: Project
  priority?: boolean
}) {
  const host = new URL(project.liveUrl).host

  const [live, setLive] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  // Avoid starting a live preview when someone simply moves
  // the mouse across the project section.
  const start = () => {
    window.clearTimeout(timer.current)

    timer.current = window.setTimeout(() => {
      setLive(true)
    }, 350)
  }

  const stop = () => {
    window.clearTimeout(timer.current)
    setLive(false)
  }

  useEffect(() => {
    return () => {
      window.clearTimeout(timer.current)
    }
  }, [])

  const desktopImage = project.previewImage
  const mobileImage = project.previewImageMobile

  return (
    <div
      className="relative"
      aria-hidden={priority ? undefined : true}
      onMouseEnter={start}
      onMouseLeave={stop}
      onFocus={start}
      onBlur={stop}
    >
      {/* Desktop browser preview */}
      <BrowserChrome
        url={host}
        className="relative z-10"
      >
        <ScaledFrame
          project={project}
          src={project.liveUrl}
          title={`${project.name} desktop website preview`}
          image={desktopImage}
          width={1280}
          height={800}
          live={live}
          priority={priority}
        />
      </BrowserChrome>

      {/* Mobile device preview */}
      <PhoneChrome
        className="absolute -right-3 bottom-[-8%] z-20 w-[28%] min-w-16 sm:-right-6 sm:w-[30%]"
      >
        <ScaledFrame
          project={project}
          src={project.liveUrl}
          title={`${project.name} mobile website preview`}
          image={mobileImage}
          width={390}
          height={844}
          compact
          priority={priority}
        />
      </PhoneChrome>
    </div>
  )
}