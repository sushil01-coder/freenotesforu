import { Link } from 'react-router'
import { ArrowUpRight, Landmark, MapPin } from 'lucide-react'
import Card from '../common/Card'
import SampleBadge from '../common/SampleBadge'

/** A university in the directory. Counts are optional and only shown when supplied. */
export default function UniversityCard({ to, name, shortName, location, programCount, sample = false }) {
  return (
    <Card interactive className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-3">
        <div className="grid size-12 place-items-center rounded-xl bg-brand-100 text-primary transition duration-300 group-hover:bg-brand-gradient group-hover:text-white">
          <Landmark aria-hidden className="size-6" />
        </div>
        <ArrowUpRight
          aria-hidden
          className="size-5 text-brand-300 transition duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
        />
      </div>
      <h3 className="mt-5 font-display text-lg leading-snug font-semibold text-navy">
        <Link to={to} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
          {name}
        </Link>
      </h3>
      <div className="mt-1 flex flex-wrap items-center gap-2">
        {shortName && <p className="text-sm font-semibold text-primary">{shortName}</p>}
        {sample && <SampleBadge />}
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-5 text-sm text-body">
        {location && (
          <span className="inline-flex items-center gap-1.5">
            <MapPin aria-hidden className="size-4 text-brand-400" />
            {location}
          </span>
        )}
        {programCount !== undefined && (
          <span>
            {programCount} {programCount === 1 ? 'program' : 'programs'}
          </span>
        )}
      </div>
    </Card>
  )
}
