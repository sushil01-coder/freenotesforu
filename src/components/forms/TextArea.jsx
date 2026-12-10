import { useId } from 'react'
import Field from './Field'
import { fieldBase, fieldError } from './fieldStyles'
import { cn } from '../../utils/cn'

/** Multi-line text input. */
export default function TextArea({ label, hint, error, className, id, required, rows = 4, ref, ...rest }) {
  const autoId = useId()
  const textareaId = id ?? autoId
  const describedBy = error ? `${textareaId}-error` : hint ? `${textareaId}-hint` : undefined

  return (
    <Field id={textareaId} label={label} hint={hint} error={error} required={required}>
      <textarea
        id={textareaId}
        ref={ref}
        rows={rows}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(fieldBase, 'min-h-28 resize-y py-3', error && fieldError, className)}
        {...rest}
      />
    </Field>
  )
}
