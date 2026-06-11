// Registers GSAP plugins exactly once. Import gsap from here, never from 'gsap'.
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)

// motion tokens mirrored for JS-driven animation (see tokens.css)
export const EASE = {
  settle: 'expo.out',
  drain: 'power2.in',
  sluice: '0.32, 0.72, 0, 1',
} as const

export const DUR = {
  ripple: 0.2,
  settle: 0.42,
  drain: 0.28,
  sluice: 0.6,
  monsoon: 1.2,
} as const

export { gsap, ScrollTrigger, SplitText, useGSAP }
