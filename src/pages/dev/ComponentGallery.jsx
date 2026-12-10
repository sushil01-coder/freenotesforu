import { useState } from 'react'
import { Download, Mail, Plus, Trash2 } from 'lucide-react'
import ResourceCard from '../../components/cards/ResourceCard'
import SubjectCard from '../../components/cards/SubjectCard'
import UniversityCard from '../../components/cards/UniversityCard'
import Badge from '../../components/common/Badge'
import Breadcrumbs from '../../components/common/Breadcrumbs'
import Button from '../../components/common/Button'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import Container from '../../components/common/Container'
import EmptyState from '../../components/common/EmptyState'
import ErrorState from '../../components/common/ErrorState'
import Modal from '../../components/common/Modal'
import PageHeader from '../../components/common/PageHeader'
import Pagination from '../../components/common/Pagination'
import Reveal from '../../components/common/Reveal'
import Skeleton, { SkeletonCard, SkeletonText } from '../../components/common/Skeleton'
import Table from '../../components/common/Table'
import FilterBar from '../../components/forms/FilterBar'
import SearchBar from '../../components/forms/SearchBar'
import SelectInput from '../../components/forms/SelectInput'
import TextArea from '../../components/forms/TextArea'
import TextInput from '../../components/forms/TextInput'
import { useToast } from '../../hooks/useToast'

/*
 * DEVELOPER-ONLY page (available at /dev/components while running `npm run dev`).
 * It is removed from the production build.
 *
 * Every value below is obviously labelled "Sample" and exists only to show how
 * the components look. None of it is real data and none of it can reach production.
 */

const sampleOptions = [
  { value: 'a', label: 'Sample option A' },
  { value: 'b', label: 'Sample option B' },
]

const sampleRows = [
  { id: 1, title: 'Sample resource one', category: 'Study Notes', status: 'Published' },
  { id: 2, title: 'Sample resource two', category: 'Model Questions', status: 'Pending' },
  { id: 3, title: 'Sample resource three', category: 'Previous Year Questions', status: 'Rejected' },
]

const statusTone = { Published: 'success', Pending: 'warning', Rejected: 'danger' }

function Section({ title, description, children }) {
  return (
    <Reveal as="section" className="mb-14">
      <h2 className="font-display text-2xl font-bold text-navy">{title}</h2>
      {description && <p className="mt-1.5 mb-6 text-sm text-body">{description}</p>}
      {!description && <div className="mb-6" />}
      {children}
    </Reveal>
  )
}

export default function ComponentGallery() {
  const toast = useToast()
  const [page, setPage] = useState(4)
  const [modalOpen, setModalOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [confirmLoading, setConfirmLoading] = useState(false)
  const [filters, setFilters] = useState({ one: '', two: 'b', three: '', four: '' })
  const [showEmptyTable, setShowEmptyTable] = useState(false)

  const filterDefs = [
    { id: 'one', label: 'Sample filter one', placeholder: 'All', options: sampleOptions, value: filters.one },
    { id: 'two', label: 'Sample filter two', placeholder: 'All', options: sampleOptions, value: filters.two },
    { id: 'three', label: 'Sample filter three', placeholder: 'All', options: sampleOptions, value: filters.three },
    { id: 'four', label: 'Sample sort', placeholder: 'Newest', options: sampleOptions, value: filters.four },
  ]

  function handleConfirm() {
    setConfirmLoading(true)
    setTimeout(() => {
      setConfirmLoading(false)
      setConfirmOpen(false)
      toast.success('The sample action finished.', { title: 'Done' })
    }, 1200)
  }

  return (
    <Container className="py-10 sm:py-14">
      <PageHeader
        eyebrow="Developer tool"
        title="Component gallery"
        description="Every shared component in one place. All content here is clearly labelled sample content and is not part of the production site."
        breadcrumbs={[{ label: 'Dev' }, { label: 'Components' }]}
      />

      <Section title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="soft">Soft</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger" leftIcon={Trash2}>
            Danger
          </Button>
          <Button leftIcon={Download}>With icon</Button>
          <Button loading>Loading</Button>
          <Button disabled>Disabled</Button>
          <Button to="/search" variant="secondary">
            Router link
          </Button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
        </div>
      </Section>

      <Section title="Badges">
        <div className="flex flex-wrap gap-2">
          <Badge>Brand</Badge>
          <Badge tone="neutral">Neutral</Badge>
          <Badge tone="success" dot>
            Published
          </Badge>
          <Badge tone="warning" dot>
            Pending
          </Badge>
          <Badge tone="danger" dot>
            Rejected
          </Badge>
          <Badge tone="info" dot>
            Changes requested
          </Badge>
        </div>
      </Section>

      <Section title="Search bar">
        <div className="space-y-4">
          <SearchBar onSearch={(query) => toast.info(`Searched for: "${query}"`)} />
          <SearchBar size="lg" onSearch={(query) => toast.info(`Searched for: "${query}"`)} />
        </div>
      </Section>

      <Section title="Form controls">
        <div className="grid gap-5 md:grid-cols-2">
          <TextInput label="Text input" placeholder="Type something" hint="This is helper text." icon={Mail} />
          <TextInput label="With an error" defaultValue="not-an-email" error="Enter a valid email address." required />
          <SelectInput label="Select" placeholder="Choose one" options={sampleOptions} />
          <TextInput label="Disabled" defaultValue="Cannot edit" disabled />
          <div className="md:col-span-2">
            <TextArea label="Text area" placeholder="Write a description" hint="Up to 500 characters." />
          </div>
        </div>
      </Section>

      <Section title="Filters" description="Choose or remove options to see the active filter chips and the Clear all action.">
        <FilterBar
          filters={filterDefs}
          onChange={(id, value) => setFilters((current) => ({ ...current, [id]: value }))}
          onClear={() => setFilters({ one: '', two: '', three: '', four: '' })}
        />
      </Section>

      <Section title="Cards" description="Cards only display what they are given. Missing props are simply not shown.">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <ResourceCard
            to="/resources/sample"
            title="Sample resource title that is long enough to wrap onto a second line"
            category="Study Notes"
            university="Sample University"
            program="Sample Program"
            subject="Sample Subject"
            publishedLabel="Sample date"
            downloadUrl="#"
          />
          <UniversityCard to="/universities/sample" name="Sample University" shortName="SU" location="Sample City" programCount={3} />
          <SubjectCard to="/subjects/sample" name="Sample Subject" code="SMP 101" period="Sample semester" resourceCount={1} />
        </div>
      </Section>

      <Section title="Table">
        <div className="mb-4 flex items-center gap-3">
          <Button size="sm" variant="secondary" onClick={() => setShowEmptyTable((current) => !current)}>
            {showEmptyTable ? 'Show rows' : 'Show empty state'}
          </Button>
        </div>
        <Table
          caption="Sample resources"
          columns={[
            { key: 'title', header: 'Title', render: (row) => <span className="font-semibold text-navy">{row.title}</span> },
            { key: 'category', header: 'Category' },
            { key: 'status', header: 'Status', render: (row) => <Badge tone={statusTone[row.status]} dot>{row.status}</Badge> },
          ]}
          rows={showEmptyTable ? [] : sampleRows}
          emptyState={<EmptyState title="No resources found" description="Try a different search or clear your filters." action={<Button leftIcon={Plus}>Add resource</Button>} />}
        />
        <p className="mt-6 mb-3 text-sm font-semibold text-navy">Loading state</p>
        <Table caption="Loading sample" columns={[{ key: 'a', header: 'Title' }, { key: 'b', header: 'Category' }, { key: 'c', header: 'Status' }]} loading />
      </Section>

      <Section title="Pagination & breadcrumbs">
        <Breadcrumbs items={[{ label: 'Universities', to: '/universities' }, { label: 'Programs', to: '/programs' }, { label: 'Sample page' }]} />
        <Pagination page={page} totalPages={12} onPageChange={setPage} className="mt-8" />
      </Section>

      <Section title="Loading skeletons">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <SkeletonCard />
          <div className="space-y-4 rounded-2xl border border-line bg-white p-5">
            <Skeleton className="h-6 w-1/2" />
            <SkeletonText lines={4} />
          </div>
        </div>
      </Section>

      <Section title="Empty & error states">
        <div className="grid gap-5 lg:grid-cols-2">
          <EmptyState title="No bookmarks yet" description="Save a resource and it will appear here." />
          <ErrorState onRetry={() => toast.warning('Retrying…')} />
        </div>
      </Section>

      <Section title="Toasts, modal and confirmation">
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => toast.success('Your changes were saved.', { title: 'Saved' })}>
            Success toast
          </Button>
          <Button variant="secondary" onClick={() => toast.error('The upload failed. Please try again.', { title: 'Upload failed' })}>
            Error toast
          </Button>
          <Button variant="secondary" onClick={() => toast.warning('This file is close to the size limit.')}>
            Warning toast
          </Button>
          <Button variant="secondary" onClick={() => toast.info('A new version is available.')}>
            Info toast
          </Button>
          <Button onClick={() => setModalOpen(true)}>Open modal</Button>
          <Button variant="danger" onClick={() => setConfirmOpen(true)}>
            Open confirmation
          </Button>
        </div>
      </Section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Sample modal"
        description="Press Escape, click outside or use the close button. Tab stays inside the dialog."
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setModalOpen(false)}>Save</Button>
          </>
        }
      >
        <TextInput label="Sample field" placeholder="Focus starts on the dialog" />
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this sample item?"
        description="This only demonstrates the confirmation pattern. Nothing is deleted."
        confirmLabel="Delete"
        tone="danger"
        loading={confirmLoading}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmOpen(false)}
      />
    </Container>
  )
}
