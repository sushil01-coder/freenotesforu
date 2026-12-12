import { Link } from 'react-router'
import { ArrowUpRight, BookOpen, Download, FileText, GraduationCap, Landmark } from 'lucide-react'
import Badge from '../common/Badge'
import Card from '../common/Card'
import SampleBadge from '../common/SampleBadge'

/**
 * One study resource in a list. It only displays what it is given — it never
 * invents counts or dates. Leave a prop out and that line simply is not shown.
 *
 * The title is a "stretched link", so the whole card is clickable. The optional
 * download button sits above it (relative z-10) as its own separate link.
 */
export default function ResourceCard({
  to,
  title,
  category,
  university,
  program,
  subject,
  examYear,
  publishedLabel,
  downloadUrl,
  sample = false,
}) {
  const meta = [
    { icon: Landmark, value: university },
    { icon: GraduationCap, value: program },
    { icon: BookOpen, value: subject },
  ].filter((entry) => entry.value)

  return (
    <Card interactive className="flex h-full flex-col">
      <div className="flex items-start gap-4">
        <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-100 text-primary transition duration-300 group-hover:bg-brand-gradient group-hover:text-white">
          <FileText aria-hidden className="size-6" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            {category && <Badge tone="brand">{category}</Badge>}
            {examYear && <Badge tone="neutral">{examYear}</Badge>}
            {sample && <SampleBadge />}
          </div>
          <h3 className="line-clamp-2 font-display text-base leading-snug font-semibold text-navy">
            <Link to={to} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
              {title}
            </Link>
          </h3>
        </div>
      </div>

      {meta.length > 0 && (
        <ul className="mt-4 space-y-1.5 text-sm">
          {meta.map(({ icon: Icon, value }) => (
            <li key={value} className="flex items-center gap-2 text-body">
              <Icon aria-hidden className="size-4 shrink-0 text-brand-400" />
              <span className="truncate">{value}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto flex items-center justify-between gap-3 pt-5">
        <span className="text-xs text-muted">{publishedLabel}</span>
        <div className="flex items-center gap-2">
          {downloadUrl && (
            <a
              href={downloadUrl}
              download
              aria-label={`Download ${title}`}
              className="relative z-10 grid size-9 place-items-center rounded-lg text-muted transition hover:bg-brand-100 hover:text-primary"
            >
              <Download aria-hidden className="size-4.5" />
            </a>
          )}
          <ArrowUpRight
            aria-hidden
            className="size-5 text-brand-300 transition duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
          />
        </div>
      </div>
    </Card>
  )
}
