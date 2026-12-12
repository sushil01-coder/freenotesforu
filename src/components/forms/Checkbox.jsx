import { useId } from 'react'
import { CircleAlert } from 'lucide-react'

/** Checkbox with a clickable label. `children` is the label (it may contain links). */
export default function Checkbox({ error, children, id, ...rest }) {
  const autoId = useId()
  const inputId = id ?? autoId
  return (
    <div>
      <div className="flex items-start gap-3">
        <input
          id={inputId}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className="mt-0.5 size-5 shrink-0 cursor-pointer rounded-md border-line accent-primary"
          {...rest}
        />
        <label htmlFor={inputId} className="cursor-pointer text-sm text-body">
          {children}
        </label>
      </div>
      {error && (
        <p id={`${inputId}-error`} className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-danger">
          <CircleAlert aria-hidden className="size-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  )
}
