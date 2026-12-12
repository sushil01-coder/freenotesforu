import { Link } from 'react-router'
import { ArrowUpRight, BookOpen } from 'lucide-react'
import Badge from '../common/Badge'
import Card from '../common/Card'
import SampleBadge from '../common/SampleBadge'

/** A subject inside a program and academic period. Counts are optional. */
export default function SubjectCard({ to, name, code, period, resourceCount, sample = false }) {
  return (
    <Card interactive className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-3">
        <div className="grid size-12 place-items-center rounded-xl bg-brand-100 text-primary transition duration-300 group-hover:bg-brand-gradient group-hover:text-white">
          <BookOpen aria-hidden className="size-6" />
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          {sample && <SampleBadge />}
          {code && <Badge tone="neutral">{code}</Badge>}
        </div>
      </div>
      <h3 className="mt-5 font-display text-lg leading-snug font-semibold text-navy">
        <Link to={to} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
          {name}
        </Link>
      </h3>
      <div className="mt-auto flex items-center justify-between gap-3 pt-5 text-sm text-body">
        <span>{period}</span>
        <span className="inline-flex items-center gap-1.5">
          {resourceCount !== undefined && (
            <span>
              {resourceCount} {resourceCount === 1 ? 'resource' : 'resources'}
            </span>
          )}
          <ArrowUpRight
            aria-hidden
            className="size-5 text-brand-300 transition duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
          />
        </span>
      </div>
    </Card>
  )
}
