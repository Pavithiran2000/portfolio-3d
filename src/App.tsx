import { useLenisRoot } from '@/hooks/useLenis'
import { Nav } from '@/components/layout/Nav'
import { Footer } from '@/components/layout/Footer'
import { GrainOverlay } from '@/components/layout/GrainOverlay'
import { Hero } from '@/components/sections/Hero'

// Placeholder shells — each section is replaced in its own build step.
const SECTIONS = [
  { id: 'work', number: '02', title: 'Selected Work' },
  { id: 'about', number: '03', title: 'About' },
  { id: 'lab', number: '04', title: 'Lab' },
  { id: 'contact', number: '05', title: 'Contact' },
]

export default function App() {
  useLenisRoot()

  return (
    <div id="top">
      <a
        href="#main"
        className="furniture sr-only z-50 rounded-[var(--radius-ui)] bg-earth px-4 py-3 text-sandstone focus:not-sr-only focus:fixed focus:left-5 focus:top-5"
      >
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <Hero />

        {SECTIONS.map((section) => (
          <section key={section.id} id={section.id} className="min-h-dvh">
            <div className="mx-auto max-w-[1440px] px-5 md:px-16">
              <div className="seam" />
              <p className="furniture py-6 text-rain">
                Sec {section.number} — {section.title}
              </p>
              <h2 className="font-display text-4xl text-sandstone/20">
                {section.title}
              </h2>
            </div>
          </section>
        ))}
      </main>
      <Footer />
      <GrainOverlay />
    </div>
  )
}
