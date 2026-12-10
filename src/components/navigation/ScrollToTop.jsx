import { useEffect } from 'react'
import { useLocation } from 'react-router'

/** Jumps back to the top of the page whenever the route changes. Renders nothing. */
export default function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])

  return null
}
