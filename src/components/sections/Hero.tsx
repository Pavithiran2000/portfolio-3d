import { useMemo, useRef, useState } from 'react'
import { gsap, ScrollTrigger, SplitText, useGSAP, DUR, EASE } from '@/lib/gsap-setup'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { HeroScene, type HeroSceneHandle } from '@/components/webgl/HeroScene'
import { createHeroUniforms } from '@/components/webgl/ParticleField'

export function Hero() {
  const reduced = useReducedMotion()
  const sectionRef = useRef<HTMLElement>(null)
  const canvasWrapRef = useRef<HTMLDivElement>(null)
  const copyRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(true)
  // intro waits for the first rendered frame — shader compile must not eat the rain
  const [ready, setReady] = useState(false)

  const uniforms = useMemo(() => createHeroUniforms(), [])
  const handle = useMemo<HeroSceneHandle>(() => ({ scroll: { value: 0 } }), [])

  const isMobile = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches,
    [],
  )

  useGSAP(
    () => {
      const copy = copyRef.current
      if (!copy) return
      const kicker = copy.querySelector('[data-hero-kicker]')
      const cue = copy.querySelector('[data-hero-cue]')

      if (reduced) {
        // law 6: final states instantly — still water, visible type, no pin
        uniforms.uMorphTerrace.value = 1
        uniforms.uMorphLevel.value = 1
        return
      }
      if (!ready) return

      /* intro: rain (1.2s) → caught into terraces → held → settles level */
      const intro = gsap.timeline({ delay: 0.3 })
      intro
        .to(uniforms.uMorphTerrace, { value: 1, duration: 1.1, ease: 'power3.inOut' }, 1.2)
        .to(uniforms.uMorphLevel, { value: 1, duration: 1.2, ease: 'power2.inOut' }, 2.9)

      // type is the reward for stillness — masked lines, after the water levels.
      // Elements stay hidden until the split exists (fonts load late from
      // Fontshare); re-splits after the first reveal show instantly.
      let revealed = false
      gsap.set(copy, { autoAlpha: 1 })
      gsap.set('[data-hero-lines]', { autoAlpha: 0 })
      SplitText.create('[data-hero-lines]', {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit: (self) => {
          const tl = gsap.timeline({
            delay: revealed ? 0 : 3.5,
            onComplete: () => {
              revealed = true
            },
          })
          tl.set(self.elements, { autoAlpha: 1 }).from(
            self.lines,
            {
              yPercent: 110,
              duration: revealed ? 0 : 1.0,
              stagger: revealed ? 0 : 0.08,
              ease: EASE.settle,
            },
            0,
          )
          return tl
        },
      })
      gsap.from(kicker, { autoAlpha: 0, y: 16, duration: DUR.settle, ease: EASE.settle, delay: 3.4 })
      gsap.from(cue, { autoAlpha: 0, duration: DUR.settle, ease: EASE.settle, delay: 4.4 })

      /* handoff: 100vh of scrub — camera tilts to the water, canvas yields */
      const st = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          handle.scroll.value = self.progress
        },
        onLeave: () => setActive(false),
        onEnterBack: () => setActive(true),
      })

      // copy drains upward early; canvas fades late, into the first seam
      gsap.to(copy, {
        autoAlpha: 0,
        y: -40,
        ease: 'none',
        scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: '40% top', scrub: true },
      })
      gsap.to(canvasWrapRef.current, {
        autoAlpha: 0,
        ease: 'none',
        scrollTrigger: { trigger: sectionRef.current, start: '55% top', end: 'bottom bottom', scrub: true },
      })

      return () => st.kill()
    },
    { scope: sectionRef, dependencies: [reduced, ready], revertOnUpdate: true },
  )

  return (
    <section ref={sectionRef} className={reduced ? 'relative h-dvh' : 'relative h-[200dvh]'}>
      <div className="sticky top-0 h-dvh overflow-hidden">
        <div ref={canvasWrapRef} className="absolute inset-0" aria-hidden>
          <HeroScene
            uniforms={uniforms}
            handle={handle}
            eventSourceRef={sectionRef}
            isMobile={isMobile}
            reduced={reduced}
            active={active}
            onFirstFrame={() => setReady(true)}
          />
        </div>

        <div
          ref={copyRef}
          className="pointer-events-none relative z-10 mx-auto flex h-full w-full max-w-[1440px] flex-col justify-end px-5 pb-20 md:px-16"
          style={reduced ? undefined : { visibility: 'hidden' }}
        >
          <p data-hero-kicker className="furniture mb-4 text-brass">
            Product Engineer — Sri Lanka
          </p>
          <h1 data-hero-lines className="font-display text-hero font-bold">
            Pavithiran
          </h1>
          <p data-hero-lines className="mt-6 max-w-[52ch] text-lg text-sandstone/90">
            I build complete systems end-to-end: multi-tenant SaaS, ERP, and AI
            products doing real work in production.
          </p>
          <p data-hero-cue className="furniture mt-16 text-mist">
            <span
              aria-hidden
              className="mr-3 inline-block h-px w-10 translate-y-[-3px] bg-brass/40"
            />
            scroll — the water settles
          </p>
        </div>
      </div>
    </section>
  )
}
