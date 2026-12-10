import { RefreshCw, TriangleAlert } from 'lucide-react'
import Button from './Button'
import { cn } from '../../utils/cn'

/** Shown when loading fails. Gives the user a clear message and a way to retry. */
export default function ErrorState({
  title = 'Something went wrong',
  description = 'We could not load this right now. Please check your connection and try again.',
  onRetry,
  className,
}) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center rounded-3xl border border-danger/20 bg-danger/5 px-6 py-14 text-center',
        className,
      )}
    >
      <div className="mb-5 grid size-16 place-items-center rounded-2xl bg-danger/10 text-danger">
        <TriangleAlert aria-hidden className="size-8" />
      </div>
      <h3 className="font-display text-lg font-semibold text-navy">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-body">{description}</p>
      {onRetry && (
        <Button variant="secondary" className="mt-6" leftIcon={RefreshCw} onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}
