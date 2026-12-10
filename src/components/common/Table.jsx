import Skeleton from './Skeleton'
import { cn } from '../../utils/cn'

const ALIGN = { left: 'text-left', center: 'text-center', right: 'text-right' }

/**
 * Data table with loading and empty states built in.
 *
 *   <Table
 *     caption="Resources"
 *     columns={[{ key: 'title', header: 'Title' }, { key: 'status', header: 'Status', render: (row) => <Badge>{row.status}</Badge> }]}
 *     rows={rows}
 *     rowKey="id"
 *     loading={isLoading}
 *     emptyState={<EmptyState … />}
 *   />
 */
export default function Table({
  columns,
  rows = [],
  rowKey = 'id',
  loading = false,
  skeletonRows = 5,
  emptyState,
  caption,
  className,
}) {
  const getKey = typeof rowKey === 'function' ? rowKey : (row) => row[rowKey]
  const showEmpty = !loading && rows.length === 0 && emptyState

  if (showEmpty) return emptyState

  return (
    <div className={cn('overflow-hidden rounded-2xl border border-line bg-white shadow-card', className)}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[36rem] border-collapse text-sm">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead>
            <tr className="border-b border-line bg-brand-50">
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={cn(
                    'px-5 py-3.5 font-display text-xs font-semibold tracking-wide text-navy uppercase',
                    ALIGN[column.align ?? 'left'],
                    column.className,
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody aria-busy={loading || undefined}>
            {loading
              ? Array.from({ length: skeletonRows }, (_, rowIndex) => (
                  <tr key={rowIndex} className="border-b border-line/70 last:border-0">
                    {columns.map((column) => (
                      <td key={column.key} className="px-5 py-4">
                        <Skeleton className="h-4 w-full max-w-40" />
                      </td>
                    ))}
                  </tr>
                ))
              : rows.map((row) => (
                  <tr
                    key={getKey(row)}
                    className="border-b border-line/70 transition-colors last:border-0 hover:bg-brand-50/70"
                  >
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={cn('px-5 py-4 text-body', ALIGN[column.align ?? 'left'], column.className)}
                      >
                        {column.render ? column.render(row) : row[column.key]}
                      </td>
                    ))}
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
