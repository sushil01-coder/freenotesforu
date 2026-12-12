import { AtSign, Code, ExternalLink, Globe } from 'lucide-react'
import { cn } from '../../utils/cn'

// This version of lucide-react ships no brand logos, so each link uses a neutral icon plus its text label.
const ICONS = { portfolio: Globe, github: Code, x: AtSign, instagram: AtSign }

/** Row of external profile links. Opens in a new tab and says so for screen readers. */
export default function SocialLinks({ links, className }) {
  return (
    <ul className={cn('flex flex-wrap gap-3', className)}>
      {links.map((link) => {
        const Icon = ICONS[link.id] ?? ExternalLink
        return (
          <li key={link.id}>
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-semibold text-navy shadow-card transition hover:-translate-y-0.5 hover:border-primary/40 hover:text-primary"
            >
              <Icon aria-hidden className="size-4.5 text-primary" />
              {link.label}
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
        )
      })}
    </ul>
  )
}
