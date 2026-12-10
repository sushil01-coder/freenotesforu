import { cn } from '../../utils/cn'

/** Centers content and keeps a comfortable maximum width with side padding that grows on bigger screens. */
export default function Container({ as: Tag = 'div', className, children, ...rest }) {
  return (
    <Tag className={cn('mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8', className)} {...rest}>
      {children}
    </Tag>
  )
}
