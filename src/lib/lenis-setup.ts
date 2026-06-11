import Lenis from 'lenis'
import { gsap, ScrollTrigger } from './gsap-setup'

let lenis: Lenis | null = null

/** Create the Lenis instance and sync it to GSAP's ticker (single rAF loop). */
export function initLenis(): Lenis {
  if (lenis) return lenis

  lenis = new Lenis({ autoRaf: false })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return lenis
}

export function destroyLenis(): void {
  if (!lenis) return
  gsap.ticker.remove(tick)
  lenis.destroy()
  lenis = null
}

export function getLenis(): Lenis | null {
  return lenis
}

function tick(time: number) {
  lenis?.raf(time * 1000)
}
