import { cn } from '../../utils/cn'

const TONES = {
  brand: 'bg-brand-100 text-brand-700',
  neutral: 'bg-slate-100 text-slate-700',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  danger: 'bg-danger/10 text-danger',
  info: 'bg-info/10 text-info',
}

const SIZES = {
  sm: 'px-2.5 py-1 text-xs',
  lg: 'px-3.5 py-1.5 text-sm',
}

/**
 * Small status / category pill. Pass `dot` for a coloured status dot.
 * Use `size` to change its size. Do not override size or display with `className`:
 * two conflicting Tailwind classes on one element are resolved by stylesheet order, not by
 * the order you write them in. `className` is for spacing such as `mt-2`.
 */
export default function Badge({ tone = 'brand', size = 'sm', dot = false, className, children }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full font-semibold', SIZES[size], TONES[tone], className)}>
      {dot && <span aria-hidden className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  )
}
