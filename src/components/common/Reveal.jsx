import { useReveal } from '../../hooks/useReveal'
import { cn } from '../../utils/cn'

/**
 * Fades and slides its children in when they scroll into view.
 * `delay` (ms) lets you stagger a row of cards.
 *
 *   <Reveal delay={120}><Card>…</Card></Reveal>
 */
export default function Reveal({ as: Tag = 'div', delay = 0, className, style, children, ...rest }) {
  const [ref, visible] = useReveal()
  return (
    <Tag
      ref={ref}
      className={cn('reveal', visible && 'is-visible', className)}
      style={{ '--reveal-delay': `${delay}ms`, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  )
}
