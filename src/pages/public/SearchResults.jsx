import Container from '../../components/common/Container'
import PageHeader from '../../components/common/PageHeader'
import { usePageTitle } from '../../hooks/usePageTitle'
import ResourceBrowser from '../../features/resources/ResourceBrowser'

export default function SearchResults() {
  usePageTitle('Search')
  return (
    <Container className="py-10 sm:py-14">
      <PageHeader
        eyebrow="Search"
        title="Search all resources"
        description="Search by title, subject, program or university, then narrow the results with filters."
        breadcrumbs={[{ label: 'Search' }]}
      />
      <ResourceBrowser
        filterKeys={['category', 'university', 'faculty', 'program', 'period', 'subject', 'year']}
        emptyHint="There are no resources yet."
      />
    </Container>
  )
}
