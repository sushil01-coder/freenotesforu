import { Download, ExternalLink, FileText } from 'lucide-react'
import Button from '../../components/common/Button'
import { cn } from '../../utils/cn'

// Some browsers (many phones, some embedded browsers) cannot show a PDF inside a page.
// `navigator.pdfViewerEnabled` is false there, so we show a clear fallback instead of a blank box.
const canEmbed = typeof navigator === 'undefined' || navigator.pdfViewerEnabled !== false

/** Shows a PDF in the page when the browser can, and always offers Open and Download. */
export default function PdfEmbed({ src, title, className }) {
  return (
    <div className={cn('overflow-hidden rounded-2xl border border-line bg-white shadow-card', className)}>
      {canEmbed ? (
        <iframe title={`PDF preview: ${title}`} src={src} className="block h-full min-h-[28rem] w-full bg-brand-50" />
      ) : (
        <div className="flex h-full min-h-[18rem] flex-col items-center justify-center gap-4 px-6 py-10 text-center">
          <div className="grid size-14 place-items-center rounded-2xl bg-brand-100 text-primary">
            <FileText aria-hidden className="size-7" />
          </div>
          <p className="max-w-sm text-sm text-body">
            Your browser cannot show PDF files inside the page. Open the file in a new tab or download it instead.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button href={src} target="_blank" rel="noopener noreferrer" leftIcon={ExternalLink}>
              Open PDF
            </Button>
            <Button href={src} download variant="secondary" leftIcon={Download}>
              Download
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
