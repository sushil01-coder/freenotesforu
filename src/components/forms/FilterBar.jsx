import { useId, useState } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import SelectInput from './SelectInput'
import { cn } from '../../utils/cn'

/**
 * Row of dropdown filters with removable "active filter" chips.
 *
 * It is fully controlled: the page keeps the values (usually in the URL query string)
 * and the options (later, from the database). This component only draws them.
 *
 *   <FilterBar
 *     filters={[{ id: 'program', label: 'Program', placeholder: 'All programs', value, options }]}
 *     onChange={(id, value) => …}
 *     onClear={() => …}
 *     columns={3}   // 2 to 5 columns on wide screens (default 4)
 *   />
 */
const COLUMNS = {
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-2 lg:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
  5: 'sm:grid-cols-2 lg:grid-cols-5',
}

export default function FilterBar({ filters, onChange, onClear, columns = 4, className }) {
  const panelId = useId()
  const [open, setOpen] = useState(false)

  const active = filters
    .filter((filter) => filter.value)
    .map((filter) => ({
      id: filter.id,
      label: filter.label,
      valueLabel: filter.options.find((option) => String(option.value) === String(filter.value))?.label ?? filter.value,
    }))

  return (
    <section aria-label="Filters" className={className}>
      <div className="flex items-center justify-between gap-3 md:hidden">
        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          aria-expanded={open}
          aria-controls={panelId}
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-semibold text-navy shadow-card"
        >
          <SlidersHorizontal aria-hidden className="size-4" />
          Filters
          {active.length > 0 && (
            <span className="grid size-5 place-items-center rounded-full bg-primary text-xs text-white">
              {active.length}
            </span>
          )}
        </button>
      </div>

      <div
        id={panelId}
        className={cn(
          'mt-3 grid gap-4 rounded-2xl border border-line bg-white p-4 shadow-card md:mt-0 md:grid',
          COLUMNS[columns] ?? COLUMNS[4],
          !open && 'hidden md:grid',
        )}
      >
        {filters.map((filter) => (
          <SelectInput
            key={filter.id}
            label={filter.label}
            placeholder={filter.placeholder ?? 'All'}
            options={filter.options}
            value={filter.value ?? ''}
            onChange={(event) => onChange(filter.id, event.target.value)}
            disabled={filter.disabled}
          />
        ))}
      </div>

      {active.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2" aria-label="Active filters">
          {active.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id, '')}
              aria-label={`Remove filter ${item.label}: ${item.valueLabel}`}
              className="group inline-flex items-center gap-1.5 rounded-full bg-brand-100 py-1.5 pr-2 pl-3 text-xs font-semibold text-brand-700 transition hover:bg-brand-200"
            >
              <span className="text-muted">{item.label}:</span> {item.valueLabel}
              <X aria-hidden className="size-3.5 transition group-hover:rotate-90" />
            </button>
          ))}
          <button
            type="button"
            onClick={onClear}
            className="rounded-full px-2 py-1 text-xs font-semibold text-primary underline-offset-4 hover:underline"
          >
            Clear all
          </button>
        </div>
      )}
    </section>
  )
}
