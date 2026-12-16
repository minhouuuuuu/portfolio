'use client'

import { useEffect, useRef } from 'react'
import dynamic from 'next/dynamic'
import { MagneticButton } from '@/components/ui/MagneticButton'
import { useLoader } from '@/components/providers/LoaderContext'
import { useLocale } from '@/components/providers/LocaleProvider'
import { CV_FILES } from '@/lib/i18n/dictionaries'
import { PERSONAL_INFO } from '@/lib/constants'
import { track } from '@/lib/analytics'

const Scene = dynamic(
  () => import('@/components/three/Scene').then((m) => m.Scene),
  { ssr: false, loading: () => <div className="canvas-placeholder" /> },
)

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLDivElement>(null)
  const line1Ref = useRef<HTMLDivElement>(null)
  const line2Ref = useRef<HTMLDivElement>(null)
  const subtitleRef = useRef<HTMLParagraphElement>(null)
  const ctaRef = useRef<HTMLDivElement>(null)
  const trustRef = useRef<HTMLDivElement>(null)

  const { loaderDone } = useLoader()
  const sceneRef = useRef<HTMLDivElement>(null)

  // Entrance animation — runs on mount (no intro loader anymore). The hide and
  // the timeline live in a single effect so elements are set to autoAlpha:0
  // synchronously before the browser paints, then revealed in order. This
  // removes the "static page then animation" flash entirely.
  useEffect(() => {
    if (!loaderDone || !sectionRef.current) return
    let ctx: { revert(): void } | undefined

    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        gsap.registerPlugin(ScrollTrigger)
        ctx = gsap.context(() => {
          // Respect reduced-motion: reveal the finished state, skip the
          // entrance. Matches the pattern in MarqueeText.
          const prefersReduced = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
          ).matches

          const nguyenLetters =
            line1Ref.current?.querySelectorAll('.hero-letter')
          const minhLetters = line2Ref.current?.querySelectorAll('.hero-letter')

          // 1. Hide everything up front so nothing flashes before the timeline.
          const hideTargets = [
            labelRef.current,
            subtitleRef.current,
            ctaRef.current,
            trustRef.current,
            ...(nguyenLetters ? Array.from(nguyenLetters) : []),
            ...(minhLetters ? Array.from(minhLetters) : []),
          ].filter(Boolean)
          gsap.set(hideTargets, { autoAlpha: 0 })

          // The 3D scene stays dark until the flat hero text has landed.
          if (sceneRef.current) gsap.set(sceneRef.current, { autoAlpha: 0 })

          // GSAP now owns visibility — release the CSS pre-hide so the
          // timeline below can reveal elements in order.
          sectionRef.current?.setAttribute('data-hero-ready', '')

          // Reduced motion: show the finished state at once, no entrance.
          if (prefersReduced) {
            gsap.set([...hideTargets, sceneRef.current].filter(Boolean), {
              autoAlpha: 1,
              x: 0,
              y: 0,
              rotateX: 0,
            })
            return
          }

          const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })

          // 2. Label slides in from left
          tl.fromTo(
            labelRef.current,
            { x: -60, autoAlpha: 0 },
            { x: 0, autoAlpha: 1, duration: 0.8 },
            0.2,
          )

          // 3. NGUYEN letters fall from top
          if (nguyenLetters) {
            tl.fromTo(
              nguyenLetters,
              { y: -120, autoAlpha: 0, rotateX: 90 },
              { y: 0, autoAlpha: 1, rotateX: 0, stagger: 0.04, duration: 0.9 },
              0.5,
            )
          }

          // 4. MINH letters rise from bottom
          if (minhLetters) {
            tl.fromTo(
              minhLetters,
              { y: 120, autoAlpha: 0, rotateX: -90 },
              { y: 0, autoAlpha: 1, rotateX: 0, stagger: 0.05, duration: 0.9 },
              0.8,
            )
          }

          // 5. Subtitle fade
          tl.fromTo(
            subtitleRef.current,
            { y: 30, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.7 },
            1.2,
          )

          // 6. CTAs slide up
          tl.fromTo(
            ctaRef.current,
            { y: 40, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.7 },
            1.4,
          )

          // 7. Trust strip fades in
          tl.fromTo(
            trustRef.current,
            { y: 20, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.7 },
            1.6,
          )

          // 8. Finally, the 3D scene reveals behind the now-settled text.
          tl.to(
            sceneRef.current,
            { autoAlpha: 1, duration: 1.2, ease: 'power2.out' },
            1.8,
          )

          // Scroll parallax on text
          gsap.to(textRef.current, {
            y: '-25%',
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          })
        }, sectionRef)
      },
    )

    return () => ctx?.revert()
  }, [loaderDone])

  const { t, locale } = useLocale()

  const handleScroll = (href: string) => {
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative h-[100svh] flex items-center justify-center overflow-hidden bg-[var(--bg)]"
    >
      {/* Three.js 3D background — revealed after the flat hero text lands */}
      <div ref={sceneRef} className="hero-anim absolute inset-0">
        <Scene />
      </div>

      {/* Radial gradient overlay */}
      <div
        className="absolute inset-0 pointer-events-none z-[1]"
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 50% 50%, transparent 0%, rgba(5,5,5,0.6) 100%)',
        }}
      />

      {/* Hero text */}
      <div
        ref={textRef}
        className="relative z-10 text-center px-6 max-w-6xl mx-auto"
      >
        {/* Label + availability badge */}
        <div
          ref={labelRef}
          className="hero-anim flex flex-wrap items-center gap-x-4 gap-y-2 justify-center mb-6"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          <div className="flex items-center gap-3">
            <span
              className="inline-block w-8 h-[1px]"
              style={{ backgroundColor: 'var(--accent)' }}
            />
            <span
              className="text-xs tracking-[0.3em] uppercase"
              style={{ color: 'var(--accent)' }}
            >
              {t.hero.label}
            </span>
          </div>

          {PERSONAL_INFO.available && (
            <span
              className="inline-flex items-center gap-2 px-3 py-1 border text-[10px] tracking-[0.25em] uppercase"
              style={{
                borderColor: 'color-mix(in srgb, var(--accent) 40%, transparent)',
                color: 'var(--text-muted)',
                background: 'color-mix(in srgb, var(--accent) 8%, transparent)',
              }}
            >
              <span className="relative flex w-2 h-2">
                <span
                  className="absolute inset-0 rounded-full animate-ping"
                  style={{ backgroundColor: 'var(--accent)', opacity: 0.6 }}
                />
                <span
                  className="relative w-2 h-2 rounded-full"
                  style={{ backgroundColor: 'var(--accent)' }}
                />
              </span>
              {t.hero.available}
            </span>
          )}
        </div>

        {/* NGUYEN */}
        <div
          ref={line1Ref}
          className="overflow-hidden"
          style={{ perspective: '800px' }}
        >
          <h1
            aria-label="NGUYEN"
            className="font-display text-[12vw] sm:text-[9.5vw] md:text-[8vw] font-black leading-none tracking-[-0.02em] uppercase"
            style={{
              fontFamily: 'var(--font-display)',
              color: 'var(--text)',
              lineHeight: 0.9,
            }}
          >
            {'NGUYEN'.split('').map((l, i) => (
              <span
                key={i}
                className="hero-letter hero-anim inline-block"
                style={{ willChange: 'transform, opacity' }}
              >
                {l}
              </span>
            ))}
          </h1>
        </div>

        {/* MINH — with accent stroke variant */}
        <div
          ref={line2Ref}
          className="overflow-hidden"
          style={{ perspective: '800px' }}
        >
          <h1
            aria-label="MINH"
            className="font-display text-[12vw] sm:text-[9.5vw] md:text-[8vw] font-black leading-none tracking-[-0.02em] uppercase"
            style={{
              fontFamily: 'var(--font-display)',
              WebkitTextStroke: '1px var(--text)',
              WebkitTextFillColor: 'transparent',
              color: 'transparent',
              lineHeight: 0.9,
            }}
          >
            {'MINH'.split('').map((l, i) => (
              <span
                key={i}
                className="hero-letter hero-anim inline-block"
                style={{ willChange: 'transform, opacity' }}
              >
                {l}
              </span>
            ))}
          </h1>
        </div>

        {/* Subtitle */}
        <p
          ref={subtitleRef}
          className="hero-anim mt-8 text-base md:text-lg max-w-md mx-auto leading-relaxed"
          style={{
            color: 'var(--text-muted)',
            fontFamily: 'var(--font-body)',
          }}
        >
          {t.hero.subtitle1}
          <br />
          {t.hero.subtitle2}
        </p>

        {/* CTAs */}
        <div
          ref={ctaRef}
          className="hero-anim mt-10 flex items-center justify-center gap-4"
        >
          <MagneticButton>
            <button
              onClick={() => handleScroll('#projects')}
              className="group relative md:px-8 px-6 py-4 font-mono text-sm tracking-widest uppercase overflow-hidden border border-[var(--accent)] text-[var(--bg)] bg-[var(--accent)]"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              <span className="relative z-10">{t.hero.viewProjects}</span>
              <span
                className="absolute inset-0 bg-transparent origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 border border-[var(--accent)]"
                style={{ transformOrigin: 'left' }}
              />
            </button>
          </MagneticButton>

          <MagneticButton>
            <a
              href={CV_FILES[locale]}
              target="_blank"
              rel="noopener noreferrer"
              download
              onClick={() => track({ name: 'cv_download', locale })}
              className="px-8 py-4 font-mono text-sm tracking-widest uppercase border-2 text-[var(--text-muted)] hover:text-[var(--text)] transition-[border-color,color,opacity] duration-300"
              style={{
                fontFamily: 'var(--font-mono)',
                borderColor: 'var(--border-strong)',
              }}
            >
              {t.hero.downloadCv}
            </a>
          </MagneticButton>
        </div>

        {/* Trust strip — real clients & previous agency */}
        <div
          ref={trustRef}
          className="hero-anim mt-14 flex flex-col items-center gap-3"
        >
          <span
            className="font-mono text-[10px] tracking-[0.3em] uppercase"
            style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}
          >
            {t.hero.previouslyAt}{' '}
            <a
              href="https://izhak.fr"
              target="_blank"
              rel="noopener noreferrer"
              className="hover-underline"
              style={{ color: 'var(--accent)' }}
            >
              IZHAK INTERACT
            </a>
          </span>
          <div
            className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-mono text-[10px] tracking-[0.22em] uppercase"
            style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}
          >
            <span style={{ opacity: 0.5 }}>{t.hero.trustedBy}</span>
            {[
              { label: 'BRASSERIE LICORNE', href: 'https://www.brasserielicorne.com/' },
              { label: 'SALPA', href: 'https://salpa-restauration.fr/' },
              { label: 'BDR THERMEA', href: null },
              { label: 'VIETTEL', href: null },
            ].map(({ label, href }) =>
              href ? (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover-underline transition-colors duration-300 hover:text-[var(--text)]"
                >
                  {label}
                </a>
              ) : (
                <span key={label}>{label}</span>
              ),
            )}
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2">
        <span
          className="font-mono text-[10px] tracking-[0.3em] uppercase"
          style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}
        >
          SCROLL
        </span>
        <div
          className="w-px h-12 origin-top"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          <div
            className="w-full bg-(--text-muted) origin-top animate-[scaleY_2s_ease-in-out_infinite]"
            style={{ height: '100%' }}
          />
        </div>
      </div>
    </section>
  )
}
