import { FlaskConical } from 'lucide-react'
import { IS_SAMPLE_DATA } from '../../services/catalog'

/**
 * Site-wide notice shown while the catalog is backed by sample data (Phase 2).
 * It disappears by itself when the catalog service switches to the real database.
 */
export default function SampleDataBanner() {
  if (!IS_SAMPLE_DATA) return null
  return (
    <div role="note" className="border-b border-warning/20 bg-warning/10 text-warning">
      <div className="mx-auto flex max-w-7xl items-start gap-2.5 px-4 py-2 text-xs font-medium sm:items-center sm:px-6 lg:px-8">
        <FlaskConical aria-hidden className="mt-0.5 size-4 shrink-0 sm:mt-0" />
        <p>
          <strong className="font-semibold">Preview with sample data.</strong> Every university, program, subject and
          file you see here is invented demo content, not a real study resource. Real, reviewed resources arrive when
          the backend is connected.
        </p>
      </div>
    </div>
  )
}
