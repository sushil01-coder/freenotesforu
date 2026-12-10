import { useContext } from 'react'
import { ToastContext } from '../context/ToastContext'

/**
 * Show feedback to the user from any component:
 *
 *   const toast = useToast()
 *   toast.success('Saved!')
 *   toast.error('Could not save', { title: 'Upload failed' })
 */
export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used inside <ToastProvider>.')
  }
  return context
}
