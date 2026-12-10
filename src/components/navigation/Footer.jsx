import { Link } from 'react-router'
import Container from '../common/Container'
import Logo from '../common/Logo'
import { footerNav } from '../../config/navigation'
import { SITE } from '../../config/site'

const CURRENT_YEAR = new Date().getFullYear()

/** Dark site footer with a soft purple glow. */
export default function Footer() {
  return (
    <footer className="relative isolate mt-24 overflow-hidden bg-navy text-brand-100">
      <div aria-hidden className="absolute -top-40 left-1/4 -z-10 size-[28rem] rounded-full bg-primary/40 blur-3xl" />
      <div aria-hidden className="absolute -right-20 -bottom-40 -z-10 size-[26rem] rounded-full bg-accent/30 blur-3xl" />

      <Container className="py-14 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_2fr]">
          <div>
            <Logo inverted />
            <p className="mt-5 max-w-sm font-display text-lg font-semibold text-white">{SITE.tagline}</p>
            <p className="mt-3 max-w-sm text-sm text-brand-200">{SITE.description}</p>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {footerNav.map((group) => (
              <div key={group.title}>
                <h2 className="font-display text-sm font-semibold tracking-wide text-white">{group.title}</h2>
                <ul className="mt-4 space-y-2.5">
                  {group.links.map((link) => (
                    <li key={link.to}>
                      <Link
                        to={link.to}
                        className="text-sm text-brand-200 transition hover:text-white hover:underline hover:underline-offset-4"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-white/10 pt-6 text-sm text-brand-300 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {CURRENT_YEAR} {SITE.name}. Made for students across Nepal.
          </p>
        </div>
      </Container>
    </footer>
  )
}
