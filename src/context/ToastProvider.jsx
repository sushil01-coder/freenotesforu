import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react'
import { ToastContext } from './ToastContext'
import { cn } from '../utils/cn'

const MAX_TOASTS = 4
const DEFAULT_DURATION = 5000

const TONES = {
  success: { icon: CircleCheck, accent: 'text-success', bar: 'bg-success' },
  error: { icon: CircleAlert, accent: 'text-danger', bar: 'bg-danger' },
  warning: { icon: TriangleAlert, accent: 'text-warning', bar: 'bg-warning' },
  info: { icon: Info, accent: 'text-info', bar: 'bg-info' },
}

function ToastItem({ toast, onDismiss }) {
  const [paused, setPaused] = useState(false)
  const remaining = useRef(toast.duration)

  // Auto-dismiss timer that pauses while the user hovers or focuses the toast,
  // so nobody loses a message they are still reading.
  useEffect(() => {
    if (paused) return undefined
    const startedAt = Date.now()
    const timer = setTimeout(() => onDismiss(toast.id), remaining.current)
    return () => {
      clearTimeout(timer)
      remaining.current -= Date.now() - startedAt
    }
  }, [paused, onDismiss, toast.id])

  const tone = TONES[toast.type]
  const Icon = tone.icon

  return (
    <div
      role={toast.type === 'error' ? 'alert' : 'status'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="pointer-events-auto relative w-full max-w-sm animate-slide-in-right overflow-hidden rounded-2xl border border-line bg-white shadow-pop"
    >
      <div className="flex items-start gap-3 p-4 pr-3">
        <Icon aria-hidden className={cn('mt-0.5 size-5 shrink-0', tone.accent)} />
        <div className="min-w-0 flex-1">
          {toast.title && <p className="font-display text-sm font-semibold text-navy">{toast.title}</p>}
          <p className={cn('text-sm', toast.title ? 'mt-0.5 text-body' : 'font-medium text-navy')}>
            {toast.message}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onDismiss(toast.id)}
          aria-label="Dismiss notification"
          className="grid size-8 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-brand-100 hover:text-primary"
        >
          <X aria-hidden className="size-4" />
        </button>
      </div>
      <div
        aria-hidden
        className={cn('h-1 origin-left animate-toast-progress', tone.bar)}
        style={{ animationDuration: `${toast.duration}ms`, animationPlayState: paused ? 'paused' : 'running' }}
      />
    </div>
  )
}

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const nextId = useRef(1)

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const push = useCallback((type, message, options = {}) => {
    const id = nextId.current++
    const toast = { id, type, message, title: options.title, duration: options.duration ?? DEFAULT_DURATION }
    setToasts((current) => [...current, toast].slice(-MAX_TOASTS))
    return id
  }, [])

  const api = useMemo(
    () => ({
      success: (message, options) => push('success', message, options),
      error: (message, options) => push('error', message, options),
      warning: (message, options) => push('warning', message, options),
      info: (message, options) => push('info', message, options),
      dismiss,
    }),
    [push, dismiss],
  )

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        aria-label="Notifications"
        role="region"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[100] flex flex-col items-center gap-3 p-4 sm:items-end sm:p-6"
      >
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}
