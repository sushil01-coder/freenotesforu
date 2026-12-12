import ResourceCard from '../../components/cards/ResourceCard'
import { formatDate } from '../../utils/format'

/** Turns catalog resources into a responsive grid of ResourceCards. Used by every page that lists resources. */
export default function ResourceGrid({ items, columns = 3 }) {
  const layout = columns === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'
  return (
    <ul className={`grid gap-5 ${layout}`}>
      {items.map((resource) => (
        <li key={resource.id} className="min-w-0">
          <ResourceCard
            to={`/resources/${resource.id}`}
            title={resource.title}
            category={resource.category.name}
            university={resource.university.name}
            program={resource.program.name}
            subject={resource.subject.name}
            examYear={resource.examYear}
            publishedLabel={resource.publishedAt ? `Published ${formatDate(resource.publishedAt)}` : undefined}
            downloadUrl={resource.file?.url}
            sample={resource.isSample}
          />
        </li>
      ))}
    </ul>
  )
}
