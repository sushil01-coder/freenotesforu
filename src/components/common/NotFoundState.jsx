import { SearchX } from 'lucide-react'
import EmptyState from './EmptyState'
import Button from './Button'

/** Shown when a page's record does not exist (or is not public). Always offers a way out. */
export default function NotFoundState({
  title = 'We could not find that page',
  description = 'It may have been moved, or the link may be incorrect.',
  backTo = '/',
  backLabel = 'Back to home',
  className,
}) {
  return (
    <EmptyState
      icon={SearchX}
      title={title}
      description={description}
      className={className}
      action={
        <Button to={backTo} variant="secondary">
          {backLabel}
        </Button>
      }
    />
  )
}
