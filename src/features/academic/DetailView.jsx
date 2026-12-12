import AsyncView from '../../components/common/AsyncView'
import NotFoundState from '../../components/common/NotFoundState'
import Container from '../../components/common/Container'
import Skeleton, { SkeletonCard } from '../../components/common/Skeleton'

function DetailSkeleton() {
  return (
    <div role="status" aria-label="Loading">
      <Skeleton className="h-4 w-64 max-w-full" />
      <Skeleton className="mt-6 h-10 w-2/3 max-w-lg" />
      <Skeleton className="mt-4 h-4 w-full max-w-xl" />
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <SkeletonCard />
        <SkeletonCard className="hidden sm:block" />
        <SkeletonCard className="hidden lg:block" />
      </div>
    </div>
  )
}

/**
 * Wraps a detail page: skeleton while loading, retry on error, "not found" when the catalog returns null.
 *
 *   <DetailView request={request} notFound={{ title: 'University not found', backTo: '/universities', backLabel: 'All universities' }}>
 *     {(data) => <UniversityContent data={data} />}
 *   </DetailView>
 */
export default function DetailView({ request, notFound, children }) {
  return (
    <Container className="py-10 sm:py-14">
      <AsyncView request={request} skeleton={<DetailSkeleton />}>
        {(data) => (data === null ? <NotFoundState {...notFound} /> : children(data))}
      </AsyncView>
    </Container>
  )
}
