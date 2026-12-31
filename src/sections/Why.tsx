
import { useLayoutEffect, useRef } from 'react'
import { principles } from '../data/services'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function Why() {
  const sectionRef = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const ctx = gsap.context(() => {
      const cards = section.querySelectorAll('.why-card')
      const heading = section.querySelector('.why-heading')

      // Respect reduced-motion preferences.
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.set(cards, { opacity: 1, y: 0 })
        gsap.set(heading, { opacity: 1, x: 0 })
        return
      }

      gsap.fromTo(
        cards,
        {
          opacity: 0,
          y: 35,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.why-grid',
            start: 'top 80%',
            once: true,
          },
        }
      )

      gsap.fromTo(
        heading,
        {
          opacity: 0,
          x: -30,
        },
        {
          opacity: 1,
          x: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: heading,
            start: 'top 85%',
            once: true,
          },
        }
      )
    }, section)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-transparent"
    >
      <div className="relative mx-auto grid max-w-6xl gap-10 px-5 py-16 md:px-8 md:py-20 lg:grid-cols-12">

        {/* LEFT: STUDIO PHILOSOPHY */}
        <div className="why-heading lg:col-span-4">

          <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-sky">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-sky" />
            Why Webshift
          </p>

          <h2 className="mt-4 font-display text-4xl font-semibold leading-[1.05] tracking-[-0.04em] text-foam md:text-5xl">
            A studio,
            <br />
            not a <span className="text-brand-gradient">queue.</span>
          </h2>

          <p className="mt-5 max-w-xs text-sm leading-relaxed text-foam/75">
            Good digital work is more than just delivering a project. It's
            about understanding your goals and building something that works.
          </p>

          <div className="mt-8 hidden items-center gap-3 lg:flex">
            <div className="h-px w-12 bg-brand-sky/60" />

            <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#8994A5]">
              The Webshift approach
            </span>
          </div>
        </div>

        {/* RIGHT: PRINCIPLE CARDS */}
        <div className="why-grid grid gap-3 sm:grid-cols-2 lg:col-span-8">

          {principles.map((item, index) => (
            <article
              key={item.title}
              className="
                why-card group relative flex min-h-[190px]
                flex-col justify-between overflow-hidden
                rounded-2xl border border-white/[0.09]
                bg-[#202124] p-5
                transition-all duration-300 ease-out
                hover:-translate-y-1
                hover:border-brand-sky/35
                hover:bg-[#25272D]
                hover:shadow-[0_12px_36px_-20px_rgba(143,211,251,0.35)]
              "
            >
              {/* NUMBER AND DECORATIVE ICON */}
              <div className="flex items-center justify-between">

                <span className="
                  font-display text-3xl font-semibold
                  text-brand-sky/90
                  transition-transform duration-300
                  group-hover:scale-105
                ">
                  {String(index + 1).padStart(2, '0')}
                </span>

                <span
                  aria-hidden="true"
                  className="
                    flex h-8 w-8 items-center justify-center
                    rounded-full border border-white/10
                    text-sm text-[#A1A6B2]
                    transition-all duration-300
                    group-hover:border-brand-sky
                    group-hover:bg-brand-sky
                    group-hover:text-graphite
                  "
                >
                  ↗
                </span>

              </div>

              {/* CARD CONTENT */}
              <div className="relative z-10 mt-8">

                <h3 className="
                  font-display text-xl font-medium
                  tracking-tight text-foam
                  transition-colors duration-300
                  group-hover:text-brand-sky
                ">
                  {item.title}
                </h3>

                <p className="
                  mt-2 text-[13px] leading-[1.65]
                  text-[#A1A6B2]
                  transition-colors duration-300
                  group-hover:text-[#C0C5D0]
                ">
                  {item.text}
                </p>

              </div>

              {/* SUBTLE HOVER LIGHTING */}
              <div
                aria-hidden="true"
                className="
                  pointer-events-none absolute -bottom-12 -right-12
                  h-32 w-32 rounded-full
                  bg-brand-sky/[0.035] blur-2xl
                  transition-all duration-500
                  group-hover:bg-brand-sky/[0.11]
                  group-hover:scale-125
                "
              />

            </article>
          ))}

        </div>
      </div>
    </section>
  )
}
