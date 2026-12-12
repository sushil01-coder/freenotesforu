import { useId, useState } from 'react'
import { Eye, EyeOff, Lock } from 'lucide-react'
import Field from './Field'
import { fieldBase, fieldError } from './fieldStyles'
import { cn } from '../../utils/cn'

/** Password field with a show/hide toggle. Accepts every normal <input> prop. */
export default function PasswordInput({ label, hint, error, className, id, required, ref, ...rest }) {
  const autoId = useId()
  const inputId = id ?? autoId
  const [visible, setVisible] = useState(false)
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined

  return (
    <Field id={inputId} label={label} hint={hint} error={error} required={required}>
      <div className="group relative">
        <Lock
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-muted transition-colors group-focus-within:text-primary"
        />
        <input
          id={inputId}
          ref={ref}
          type={visible ? 'text' : 'password'}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(fieldBase, 'h-11 pr-12 pl-11', error && fieldError, className)}
          {...rest}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted transition hover:bg-brand-100 hover:text-primary"
        >
          {visible ? <EyeOff aria-hidden className="size-4.5" /> : <Eye aria-hidden className="size-4.5" />}
        </button>
      </div>
    </Field>
  )
}
