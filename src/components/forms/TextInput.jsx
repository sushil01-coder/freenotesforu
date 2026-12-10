import { useId } from 'react'
import Field from './Field'
import { fieldBase, fieldError } from './fieldStyles'
import { cn } from '../../utils/cn'

/** Single-line text input. Accepts every normal <input> prop (type, value, onChange, …). */
export default function TextInput({ label, hint, error, icon: Icon, className, id, required, ref, ...rest }) {
  const autoId = useId()
  const inputId = id ?? autoId
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined

  return (
    <Field id={inputId} label={label} hint={hint} error={error} required={required}>
      <div className="group relative">
        {Icon && (
          <Icon
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-muted transition-colors group-focus-within:text-primary"
          />
        )}
        <input
          id={inputId}
          ref={ref}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(fieldBase, 'h-11', Icon && 'pl-11', error && fieldError, className)}
          {...rest}
        />
      </div>
    </Field>
  )
}
