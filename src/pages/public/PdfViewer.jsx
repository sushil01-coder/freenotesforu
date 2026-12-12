import { Link, useParams } from 'react-router'
import { ArrowLeft, Download } from 'lucide-react'
import Button from '../../components/common/Button'
import ErrorState from '../../components/common/ErrorState'
import NotFoundState from '../../components/common/NotFoundState'
import Container from '../../components/common/Container'
import Skeleton from '../../components/common/Skeleton'
import PdfEmbed from '../../features/resources/PdfEmbed'
import { useAsync } from '../../hooks/useAsync'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getResource } from '../../services/catalog'

/** Full-screen reading view for one published PDF. */
export default function PdfViewer() {
  const { resourceId } = useParams()
  const { data, error, reload } = useAsync(() => getResource(resourceId), [resourceId])
  usePageTitle(data?.resource ? `Reading: ${data.resource.title}` : 'PDF viewer')

  if (error) return <Container className="py-14"><ErrorState onRetry={reload} /></Container>
  if (data === undefined) {
    return (
      <Container className="py-8" aria-label="Loading">
        <Skeleton className="h-10 w-2/3 max-w-lg" />
        <Skeleton className="mt-6 h-[70vh] w-full" />
      </Container>
    )
  }
  if (data === null) {
    return (
      <Container className="py-14">
        <NotFoundState
          title="Resource not found"
          description="It may have been removed, or it has not been published."
          backTo="/search"
          backLabel="Search resources"
        />
      </Container>
    )
  }

  const { resource } = data
  return (
    <Container className="flex flex-col py-6 sm:py-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <Link
            to={`/resources/${resource.id}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            <ArrowLeft aria-hidden className="size-4" /> Back to details
          </Link>
          <h1 className="mt-1 font-display text-xl font-bold text-navy sm:text-2xl">{resource.title}</h1>
        </div>
        <Button href={resource.file.url} download variant="secondary" leftIcon={Download}>
          Download PDF
        </Button>
      </div>
      <PdfEmbed src={resource.file.url} title={resource.title} className="h-[calc(100vh-14rem)] min-h-[28rem]" />
    </Container>
  )
}
