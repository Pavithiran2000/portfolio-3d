import { useLenisRoot } from '@/hooks/useLenis'
import { Nav } from '@/components/layout/Nav'
import { Footer } from '@/components/layout/Footer'
import { GrainOverlay } from '@/components/layout/GrainOverlay'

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
        {/* hero shell — SEC 01, replaced by the particle hero in step 2 */}
        <section className="relative flex min-h-dvh flex-col justify-end">
          <div className="mx-auto w-full max-w-[1440px] px-5 pb-20 md:px-16">
            <p className="furniture mb-4 text-brass">
              Product Engineer — Sri Lanka
            </p>
            <h1 className="font-display text-hero font-bold">Pavithiran</h1>
            <p className="mt-6 max-w-[52ch] text-lg text-sandstone/90">
              I build complete systems end-to-end: multi-tenant SaaS, ERP, and
              AI products doing real work in production.
            </p>
            <p className="furniture mt-16 text-rain">
              <span aria-hidden className="mr-3 inline-block h-px w-10 translate-y-[-3px] bg-brass/40" />
              scroll — the water settles
            </p>
          </div>
        </section>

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
