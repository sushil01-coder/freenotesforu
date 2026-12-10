import { useEffect, useRef, useState } from 'react'

/**
 * Tells you when an element has scrolled into view (once).
 * Used by <Reveal> to fade content in as the visitor scrolls.
 *
 *   const [ref, visible] = useReveal()
 *   <div ref={ref} className={visible ? 'shown' : 'hidden'} />
 */
export function useReveal({ threshold = 0.12, rootMargin = '0px 0px -6% 0px' } = {}) {
  const ref = useRef(null)
  // Very old browsers have no IntersectionObserver: skip the animation and just show the content.
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    const element = ref.current
    if (!element || typeof IntersectionObserver === 'undefined') return undefined

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold, rootMargin },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [threshold, rootMargin])

  return [ref, visible]
}
