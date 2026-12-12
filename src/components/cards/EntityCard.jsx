import { Link } from 'react-router'
import { ArrowUpRight } from 'lucide-react'
import Badge from '../common/Badge'
import Card from '../common/Card'
import SampleBadge from '../common/SampleBadge'
import { pluralize } from '../../utils/format'

/**
 * One generic card for any directory entry (faculty, program, period, category…).
 * University, subject and resource cards keep their own, richer layouts.
 *
 *   <EntityCard to="/programs/x" icon={GraduationCap} title="Sample BCA" eyebrow="SBCA"
 *     lines={['Sample University A']} stats={[{ count: 3, singular: 'subject' }]} sample />
 *
 * Counts are shown only when a number is given, so nothing is ever invented.
 */
export default function EntityCard({ to, icon: Icon, title, eyebrow, lines = [], stats = [], sample = false }) {
  const shownStats = stats.filter((stat) => typeof stat.count === 'number')

  return (
    <Card interactive className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-3">
        <div className="grid size-12 place-items-center rounded-xl bg-brand-100 text-primary transition duration-300 group-hover:bg-brand-gradient group-hover:text-white">
          <Icon aria-hidden className="size-6" />
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          {sample && <SampleBadge />}
          {eyebrow && <Badge tone="neutral">{eyebrow}</Badge>}
        </div>
      </div>
      <h3 className="mt-5 font-display text-lg leading-snug font-semibold text-navy">
        <Link to={to} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
          {title}
        </Link>
      </h3>
      {lines.filter(Boolean).map((line) => (
        <p key={line} className="mt-1 text-sm text-body">
          {line}
        </p>
      ))}
      <div className="mt-auto flex items-center justify-between gap-3 pt-5 text-sm text-body">
        <span className="flex flex-wrap gap-x-3">
          {shownStats.map((stat) => (
            <span key={stat.singular}>{pluralize(stat.count, stat.singular, stat.plural)}</span>
          ))}
        </span>
        <ArrowUpRight
          aria-hidden
          className="size-5 shrink-0 text-brand-300 transition duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
        />
      </div>
    </Card>
  )
}
