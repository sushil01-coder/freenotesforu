import ErrorState from './ErrorState'

/**
 * Standard way for a page to show the three states of a request: loading, error, loaded.
 *
 *   const request = useAsync(() => catalog.getProgram(id), [id])
 *   <AsyncView request={request} skeleton={<ProgramSkeleton />}>
 *     {(data) => <ProgramPage data={data} />}
 *   </AsyncView>
 *
 * While a *reload* is running and older data exists, the old data stays visible
 * (dimmed and announced as busy) instead of flashing a skeleton.
 */
export default function AsyncView({ request, skeleton, errorTitle, errorDescription, children }) {
  const { data, error, loading, stale, reload } = request

  if (error) {
    return <ErrorState title={errorTitle} description={errorDescription} onRetry={reload} />
  }
  if (data === undefined) return skeleton ?? null

  return (
    <div aria-busy={loading || undefined} className={stale ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
      {children(data)}
    </div>
  )
}
