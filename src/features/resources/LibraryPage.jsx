import Container from '../../components/common/Container'
import PageHeader from '../../components/common/PageHeader'
import { usePageTitle } from '../../hooks/usePageTitle'
import ResourceBrowser from './ResourceBrowser'

/** A library page (Study Notes, Previous Questions, Model Questions) built from a LIBRARIES config entry. */
export default function LibraryPage({ library }) {
  usePageTitle(library.title)
  return (
    <Container className="py-10 sm:py-14">
      <PageHeader
        eyebrow={library.eyebrow}
        title={library.title}
        description={library.description}
        breadcrumbs={[{ label: library.title }]}
      />
      <ResourceBrowser
        categorySlug={library.categorySlug}
        filterKeys={library.filterKeys}
        emptyHint={library.emptyHint}
        searchLabel={`Search ${library.title.toLowerCase()}`}
      />
    </Container>
  )
}
