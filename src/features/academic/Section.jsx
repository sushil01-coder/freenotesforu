import { useId } from 'react'

/** A titled block on a detail page. Keeps heading levels and spacing consistent. */
export default function Section({ title, children, className = 'mt-12' }) {
  const id = useId()
  return (
    <section aria-labelledby={id} className={className}>
      <h2 id={id} className="mb-5 font-display text-2xl font-bold text-navy">
        {title}
      </h2>
      {children}
    </section>
  )
}
