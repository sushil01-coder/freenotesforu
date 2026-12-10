import { Link } from 'react-router'
import { Loader2 } from 'lucide-react'
import { cn } from '../../utils/cn'

const VARIANTS = {
  primary:
    'bg-brand-gradient text-white shadow-button hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgb(67_21_215/0.45)] active:translate-y-0',
  secondary:
    'border border-line bg-white text-navy shadow-card hover:-translate-y-0.5 hover:border-primary/40 hover:text-primary active:translate-y-0',
  soft: 'bg-brand-100 text-primary hover:bg-brand-200',
  ghost: 'text-body hover:bg-brand-100 hover:text-primary',
  danger:
    'bg-danger text-white shadow-[0_6px_18px_rgb(185_28_28/0.3)] hover:-translate-y-0.5 hover:bg-danger/90 active:translate-y-0',
}

const SIZES = {
  sm: 'h-9 gap-1.5 px-3.5 text-sm',
  md: 'h-11 gap-2 px-5 text-sm',
  lg: 'h-13 gap-2.5 px-7 text-base',
}

/**
 * The one button used everywhere.
 *
 *   <Button>Save</Button>
 *   <Button to="/search" variant="secondary">Search</Button>   // router link
 *   <Button href="https://..." >External</Button>               // plain <a>
 *   <Button loading>Saving…</Button>
 *
 * Use `variant` and `size` to change how it looks. `className` is only for spacing and width
 * (mt-4, w-full). Do NOT pass display or size classes such as `hidden` or `h-12`: they would
 * conflict with the button's own classes, and the stylesheet order decides which wins.
 * To hide a button on some screens, wrap it in a div that has the `hidden` class.
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  to,
  href,
  loading = false,
  disabled = false,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  fullWidth = false,
  className,
  children,
  type = 'button',
  ...rest
}) {
  const classes = cn(
    'group relative inline-flex select-none items-center justify-center overflow-hidden rounded-xl font-semibold whitespace-nowrap transition duration-200',
    'disabled:pointer-events-none disabled:opacity-55 aria-disabled:pointer-events-none aria-disabled:opacity-55',
    VARIANTS[variant],
    SIZES[size],
    fullWidth && 'w-full',
    className,
  )

  const content = (
    <>
      {variant === 'primary' && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full"
        />
      )}
      {loading ? (
        <Loader2 aria-hidden className="relative size-4 animate-spin" />
      ) : (
        LeftIcon && <LeftIcon aria-hidden className="relative size-4" />
      )}
      <span className="relative">{children}</span>
      {!loading && RightIcon && (
        <RightIcon aria-hidden className="relative size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
      )}
    </>
  )

  if (to) {
    return (
      <Link to={to} className={classes} aria-disabled={disabled || undefined} {...rest}>
        {content}
      </Link>
    )
  }

  if (href) {
    return (
      <a href={href} className={classes} aria-disabled={disabled || undefined} {...rest}>
        {content}
      </a>
    )
  }

  return (
    <button type={type} className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {content}
    </button>
  )
}
