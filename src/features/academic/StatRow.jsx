/** Small row of counted facts, for example "3 faculties · 5 programs". Only counts that are real numbers are shown. */
export default function StatRow({ stats }) {
  const shown = stats.filter((stat) => typeof stat.value === 'number')
  if (shown.length === 0) return null
  return (
    <dl className="mb-10 flex flex-wrap gap-4">
      {shown.map((stat) => (
        <div key={stat.label} className="min-w-32 rounded-2xl border border-line bg-white px-5 py-4 shadow-card">
          <dd className="font-display text-2xl font-bold text-navy">{stat.value}</dd>
          <dt className="text-sm text-body">{stat.label}</dt>
        </div>
      ))}
    </dl>
  )
}
