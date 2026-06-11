export function Footer() {
  return (
    <footer className="mx-auto max-w-[1440px] px-5 pb-10 md:px-16">
      <div className="seam mb-8" />
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <p className="furniture text-mist">
          Colombo · GMT+5:30
        </p>
        <p className="text-2xs text-mist">
          © 2026 Pavithiran · built with React, three.js, and patience
        </p>
      </div>
    </footer>
  )
}
