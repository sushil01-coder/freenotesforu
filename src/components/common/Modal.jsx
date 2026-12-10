import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useScrollLock } from '../../hooks/useScrollLock'
import { cn } from '../../utils/cn'

const FOCUSABLE =
  'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])'

const SIZES = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
}

/**
 * Accessible dialog.
 * - Rendered in a portal so it always sits above the page.
 * - Escape closes it, and Tab is kept inside it (focus trap).
 * - Focus returns to the button that opened it when it closes.
 */
export default function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  closeOnBackdrop = true,
}) {
  const titleId = useId()
  const descriptionId = useId()
  const panelRef = useRef(null)
  const onCloseRef = useRef(onClose)

  useScrollLock(open)

  // Keep the latest onClose without re-running the focus effect on every render.
  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    if (!open) return undefined
    const previouslyFocused = document.activeElement
    const panel = panelRef.current
    panel?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onCloseRef.current?.()
        return
      }
      if (event.key !== 'Tab' || !panel) return
      const items = panel.querySelectorAll(FOCUSABLE)
      if (items.length === 0) {
        event.preventDefault()
        return
      }
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement
      if (event.shiftKey && (active === first || active === panel)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      previouslyFocused?.focus?.()
    }
  }, [open])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <div
        aria-hidden
        className="absolute inset-0 animate-fade-in bg-navy/55 backdrop-blur-sm"
        onClick={closeOnBackdrop ? onClose : undefined}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={cn(
          'relative flex max-h-[90vh] w-full animate-pop-in flex-col rounded-3xl bg-white shadow-pop outline-none',
          SIZES[size],
        )}
      >
        <div className="flex items-start justify-between gap-4 p-6 pb-3">
          <div className="min-w-0">
            {title && (
              <h2 id={titleId} className="font-display text-xl font-bold text-navy">
                {title}
              </h2>
            )}
            {description && (
              <p id={descriptionId} className="mt-1.5 text-sm text-body">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="grid size-9 shrink-0 place-items-center rounded-xl text-muted transition hover:bg-brand-100 hover:text-primary"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>
        {children && <div className="overflow-y-auto px-6 py-2 text-sm text-body">{children}</div>}
        {footer && <div className="flex flex-wrap items-center justify-end gap-3 p-6 pt-4">{footer}</div>}
        {!footer && <div className="h-4" />}
      </div>
    </div>,
    document.body,
  )
}
