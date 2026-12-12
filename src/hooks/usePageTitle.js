import { useEffect } from 'react'
import { SITE } from '../config/site'

/** Sets the browser tab title, e.g. "Notes | FreeNotesforU". Pass nothing for the plain site name. */
export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE.name}` : `${SITE.name} | ${SITE.tagline}`
  }, [title])
}
