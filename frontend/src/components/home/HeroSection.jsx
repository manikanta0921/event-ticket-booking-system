export default function HeroSection({ children }) {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0">
        <img src="/images/hero.jpg" alt="Live event crowd" className="h-full w-full object-cover" loading="eager" />
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-950/90 via-indigo-900/75 to-blue-900/60" />
      </div>
      <div className="relative mx-auto max-w-6xl px-4 py-20 md:py-28">
        <div className="max-w-2xl">
          <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-caption font-medium text-white backdrop-blur">
            Your gateway to unforgettable events
          </span>
          <h1 className="mt-6 text-h1 text-white">Discover Events. Create Memories.</h1>
          <p className="mt-4 text-body text-indigo-100">
            Find amazing events around you and book your tickets effortlessly.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#featured-events" className="inline-flex items-center justify-center rounded-lg bg-white px-6 py-3 text-body font-medium text-primary-700 transition-colors hover:bg-indigo-50">
              Explore Events
            </a>
            <a href="#how-it-works" className="inline-flex items-center justify-center rounded-lg border border-white/40 px-6 py-3 text-body font-medium text-white transition-colors hover:bg-white/10">
              How It Works
            </a>
          </div>
        </div>
        <div className="mt-10">{children}</div>
      </div>
    </section>
  )
}
