import { cn } from '../../utils/cn'

/**
 * Basic white surface. With `interactive`, it lifts and glows on hover.
 * Cards that are entirely clickable should use the "stretched link" pattern:
 * put `after:absolute after:inset-0` on the main link so the whole card is
 * clickable but there is still only one real link for keyboards and screen readers.
 */
export default function Card({ as: Tag = 'div', interactive = false, padded = true, className, children, ...rest }) {
  return (
    <Tag
      className={cn(
        'relative rounded-2xl border border-line bg-white shadow-card',
        padded && 'p-5 sm:p-6',
        interactive &&
          'group transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-card-hover focus-within:-translate-y-1 focus-within:shadow-card-hover',
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  )
}
