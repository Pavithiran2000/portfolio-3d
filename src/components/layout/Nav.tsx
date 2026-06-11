const LINKS = [
  { href: '#work', label: 'Work' },
  { href: '#about', label: 'About' },
  { href: '#lab', label: 'Lab' },
  { href: '#contact', label: 'Contact' },
]

export function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-40">
      {/* scrim — keeps nav legible over any scroll position */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-linear-to-b from-laterite/90 via-laterite/50 to-transparent"
      />
      <nav
        aria-label="Primary"
        className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-6 md:px-16"
      >
        <a
          href="#top"
          className="furniture relative py-3 text-sandstone max-md:text-[11px] max-md:tracking-[0.12em]"
        >
          Pavithiran
        </a>
        <ul className="flex items-center gap-4 md:gap-10">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="furniture group relative inline-block py-3 text-mist transition-colors duration-[var(--dur-ripple)] hover:text-sandstone max-md:text-[11px] max-md:tracking-[0.12em]"
              >
                {/* brass tick — the drawing-furniture active marker */}
                <span
                  aria-hidden
                  className="absolute -left-3 top-1/2 h-px w-1.5 -translate-y-1/2 bg-brass opacity-0 transition-opacity duration-[var(--dur-ripple)] group-hover:opacity-100"
                />
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
