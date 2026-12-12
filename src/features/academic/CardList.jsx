/** Responsive list of cards. Each item is wrapped in an <li>, so screen readers announce a real list. */
export default function CardList({ items, render, label }) {
  return (
    <ul aria-label={label} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <li key={item.id} className="min-w-0">
          {render(item)}
        </li>
      ))}
    </ul>
  )
}
