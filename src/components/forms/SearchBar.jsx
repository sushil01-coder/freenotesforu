import { useId, useState } from 'react'
import { Search, X } from 'lucide-react'
import { cn } from '../../utils/cn'

/**
 * Search box. It does not search by itself: it calls onSearch(query) when the
 * visitor presses Enter or the button, and the page decides what to do.
 * Use size="lg" for the big homepage version.
 *
 * With `searchOnClear`, the ✕ button also runs onSearch(''), so results are not left filtered by text that has
 * just been erased (use it where the results sit under the box).
 *
 * Uncontrolled by default (`defaultValue`). Pass `value` + `onValueChange` to control it,
 * for example so that the box follows the URL when filters are cleared.
 */
export default function SearchBar({
  defaultValue = '',
  value: controlledValue,
  onValueChange,
  onSearch,
  placeholder = 'Search notes, questions, subjects…',
  size = 'md',
  searchOnClear = false,
  autoFocus = false,
  label = 'Search resources',
  className,
}) {
  const inputId = useId()
  const [innerValue, setInnerValue] = useState(defaultValue)
  const controlled = controlledValue !== undefined
  const value = controlled ? controlledValue : innerValue
  const setValue = (next) => {
    if (!controlled) setInnerValue(next)
    onValueChange?.(next)
  }
  const large = size === 'lg'

  function handleSubmit(event) {
    event.preventDefault()
    onSearch?.(value.trim())
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={cn(
        'group flex w-full items-center gap-2 rounded-2xl border border-line bg-white shadow-card transition duration-200',
        'focus-within:border-primary focus-within:shadow-glow',
        large ? 'p-2 pl-5' : 'p-1.5 pl-4',
        className,
      )}
    >
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <Search
        aria-hidden
        className={cn('shrink-0 text-muted transition-colors group-focus-within:text-primary', large ? 'size-6' : 'size-5')}
      />
      <input
        id={inputId}
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className={cn(
          // w-0 + flex-1: an <input> has a built-in width (about 20 characters). Without w-0 that width
          // props open any grid/flex parent on small screens and pushes the Search button off-screen.
          'w-0 min-w-0 flex-1 bg-transparent text-navy placeholder:text-muted/80 focus:outline-none [&::-webkit-search-cancel-button]:appearance-none',
          large ? 'h-12 text-base' : 'h-9 text-sm',
        )}
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            setValue('')
            if (searchOnClear) onSearch?.('')
          }}
          aria-label="Clear search"
          className="grid size-8 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-brand-100 hover:text-primary"
        >
          <X aria-hidden className="size-4" />
        </button>
      )}
      <button
        type="submit"
        className={cn(
          'shrink-0 rounded-xl bg-brand-gradient font-semibold text-white shadow-button transition duration-200 hover:shadow-[0_10px_28px_rgb(67_21_215/0.45)] active:scale-95',
          large ? 'h-12 px-7 text-base' : 'h-9 px-4 text-sm',
        )}
      >
        Search
      </button>
    </form>
  )
}
