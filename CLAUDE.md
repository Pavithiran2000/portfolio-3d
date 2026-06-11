# PROJECT: Personal Portfolio — [PAVITHIRAN]

## Identity
Portfolio of [PAVITHIRAN] — a product engineer who architects and ships complete systems
end-to-end: multi-tenant SaaS platforms, ERP systems, and AI/RAG pipelines.
<!-- Edit the line above. Example based on real work:
"Pavithiran — product engineer building multi-tenant SaaS, ERP systems, and AI legal-tech for Sri Lanka" -->

**Site thesis:** "Order from chaos." Scattered data becomes structured systems.
Every visual decision reinforces this: particles assemble into architecture,
text resolves from noise, layouts snap from loose to precise.

**Quality bar:** Awwwards Site of the Day. If a section would look at home on a
generic template marketplace, it has failed. One signature moment (the hero);
everything else disciplined and quiet.

## Stack (locked — do not substitute)
- Vite + React 19 + TypeScript, Tailwind CSS v4 (@tailwindcss/vite)
- three + @react-three/fiber + @react-three/drei + @react-three/postprocessing
- gsap + @gsap/react (ScrollTrigger, SplitText — all plugins are free now)
- lenis (smooth scroll, synced to ScrollTrigger via gsap.ticker)
- motion (for UI micro-interactions ONLY — GSAP owns all scroll animation)
- r3f-perf + leva (dev only, stripped from production build)

## Design tokens
- Background: deep dark, but NOT pure black — chosen in Phase 0 (e.g. near-#0B0C0E with a subtle hue)
- Accent: decided in Phase 0. FORBIDDEN defaults: acid green #00FF00-likes, generic purple
  gradients, teal-on-black. The accent must be justified by the creative direction.
- Type: display + body pairing decided in Phase 0. FORBIDDEN: Inter, Roboto, Space Grotesk
  as display (body utility use is fine). Type treatment must be a memorable design element.
- Glass: bg white/4–6%, border white/10%, backdrop-blur 12–20px, 1px inner highlight
- Grain: full-screen noise overlay at 3–5% opacity (CSS or shader), always on
- Spacing scale: 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96 / 128 / 192
- Radius: 12px UI, 20px cards, 999px pills

## Animation laws (violations = bug)
1. Animate ONLY transform and opacity. Never width/height/top/left. will-change used sparingly.
2. Durations: micro-interactions 150–250ms · UI transitions 300–500ms · cinematic/hero 800–1400ms.
3. Easing: entrances `expo.out` or cubic-bezier(0.22, 1, 0.36, 1). Exits faster than entrances,
   `power2.in`. Drawers/overlays: cubic-bezier(0.32, 0.72, 0, 1). NEVER linear, NEVER default ease.
4. Entrances: fade + rise (opacity 0, y: 16–24 → 1, 0). Stagger 0.05–0.08s. Text reveals are
   masked lines (yPercent: 110 → 0 inside overflow-hidden wrappers).
5. Scroll scenes: ScrollTrigger with scrub: true (or scrub: 1 for weight). Pin sections, never jank.
6. `prefers-reduced-motion: reduce` → kill all scroll/hero animation, show final states instantly,
   static hero frame. This is mandatory on every animated element.
7. Animation must be invisible — if a user would say "nice animation," it's overdone. Motion
   describes the thesis (chaos → order), it never decorates.

## WebGL rules
- One <Canvas> for the hero, dpr={[1, 2]}, frameloop default, antialias false (postprocessing handles it)
- <PerformanceMonitor> degradation chain: drop ChromaticAberration → halve particle count → drop Bloom
- Mobile (<768px): particle count ÷3, postprocessing = Bloom only, no mouse interaction
- All models: draco-compressed .glb via gltfjsx. Textures ≤2048px. HDRI 1k via <Environment files>.
- Dispose everything on unmount. Zero console errors or three.js warnings tolerated.

## Workflow rules
- ONE section per task. Never scaffold multiple sections in a single pass.
- After EVERY visual change: run dev server, screenshot via Playwright MCP at 1440px AND 390px
  widths (including mid-scroll states), self-critique against this file, fix, re-screenshot.
  Never report "done" without screenshots.
- Use context7 before writing any drei/R3F/GSAP API you are not 100% certain about.
- Performance gate per section: 60fps desktop mid-tier, no layout shift, Lighthouse a11y ≥ 95.
- Commit after each passing section: feat(hero): ..., feat(work): ...

## File structure
src/
  components/layout/    (Nav, Footer, Preloader, Cursor, GrainOverlay)
  components/sections/  (Hero, Work, About, Lab, Contact)
  components/webgl/     (ParticleField, scene rigs, shader materials)
  components/ui/        (MagneticButton, GlassPanel, Marquee, SectionHeading)
  shaders/              (.glsl or template-literal shaders)
  hooks/                (useLenis, useMousePosition, useReducedMotion)
  lib/                  (gsap-setup.ts — registers plugins ONCE, lenis-setup.ts, utils)
  styles/               (tokens.css with @theme, globals)