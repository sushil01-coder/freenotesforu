import { useId } from 'react'
import { ChevronDown } from 'lucide-react'
import Field from './Field'
import { fieldBase, fieldError } from './fieldStyles'
import { cn } from '../../utils/cn'

/**
 * Dropdown. Pass `options` as [{ value, label }]. Options come from the caller
 * (later: the database), never from a hardcoded list inside this component.
 */
export default function SelectInput({
  label,
  hint,
  error,
  options = [],
  placeholder,
  className,
  id,
  required,
  ref,
  ...rest
}) {
  const autoId = useId()
  const selectId = id ?? autoId
  const describedBy = error ? `${selectId}-error` : hint ? `${selectId}-hint` : undefined

  return (
    <Field id={selectId} label={label} hint={hint} error={error} required={required}>
      <div className="relative">
        <select
          id={selectId}
          ref={ref}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(fieldBase, 'h-11 cursor-pointer appearance-none pr-10', error && fieldError, className)}
          {...rest}
        >
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-3.5 size-4.5 -translate-y-1/2 text-muted"
        />
      </div>
    </Field>
  )
}
