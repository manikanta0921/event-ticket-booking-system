import { Link } from 'react-router-dom'

export default function CTASection() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-primary-600 to-secondary-600 px-6 py-14 text-center text-white shadow-xl">
        <h2 className="text-h2 text-white">Ready to Experience Something Amazing?</h2>
        <p className="mx-auto mt-3 max-w-2xl text-body text-indigo-100">
          Explore exciting events and reserve your tickets today.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center justify-center rounded-lg bg-white px-6 py-3 text-body font-medium text-primary-700 transition-colors hover:bg-indigo-50"
        >
          Explore Events
        </Link>
      </div>
    </section>
  )
}
