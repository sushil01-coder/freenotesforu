import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Runs an async function and tracks its result for a page.
 *
 *   const { data, error, loading, reload } = useAsync(() => catalog.getProgram(id), [id])
 *
 * - `loading` is derived: it is true whenever the stored result belongs to an
 *   older request than the one the component is asking for right now.
 * - `data` keeps showing the previous result while a new one loads (`stale`),
 *   so filters and pagination do not flash an empty screen.
 * - A slow, older request can never overwrite a newer one.
 * - Nothing is set synchronously inside the effect.
 */
export function useAsync(fetcher, deps) {
  const [attempt, setAttempt] = useState(0)
  // `lastData` is the most recent successful result, kept so it can stay on screen while reloading.
  const [settled, setSettled] = useState({ key: null, data: undefined, error: null, lastData: undefined })

  const fetcherRef = useRef(fetcher)
  useEffect(() => {
    fetcherRef.current = fetcher
  })

  // The "request key" changes whenever the dependencies change or reload() is called.
  const key = JSON.stringify([...deps, attempt])

  useEffect(() => {
    let cancelled = false
    Promise.resolve()
      .then(() => fetcherRef.current())
      .then(
        (data) => {
          if (cancelled) return
          setSettled({ key, data, error: null, lastData: data })
        },
        (error) => {
          if (cancelled) return
          setSettled((previous) => ({ key, data: undefined, error, lastData: previous.lastData }))
        },
      )
    return () => {
      cancelled = true
    }
  }, [key])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])

  const current = settled.key === key
  const loading = !current
  return {
    data: current ? settled.data : settled.lastData,
    error: current ? settled.error : null,
    loading,
    stale: loading && settled.lastData !== undefined,
    reload,
  }
}
