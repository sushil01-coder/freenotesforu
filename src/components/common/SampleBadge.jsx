import Badge from './Badge'

/**
 * Marks a record as sample data. Phase 2 has no database yet, so every university, program,
 * subject and resource on screen is invented demo content. This badge makes that visible on
 * the item itself, so a sample record can never be mistaken for a real one.
 */
export default function SampleBadge({ className }) {
  return (
    <Badge tone="warning" className={className}>
      Sample
    </Badge>
  )
}
