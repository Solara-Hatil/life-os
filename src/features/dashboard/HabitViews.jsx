import Card from '../../components/Card.jsx'
import { useStore } from '../../state/store.jsx'
import { useToday } from '../../state/dates.js'

export function Bloom() {
  const { data } = useStore()
  const today = useToday()
  const { habits, habitLog } = data
  const count = habits.filter((h) => habitLog[today]?.[h.id]).length
  return (
    <Card title="Habit Bloom">
      <svg viewBox="-60 -60 120 120" className="mx-auto w-44" role="img" aria-label={`${count} of ${habits.length} petals open`}>
        {habits.map((h, i) => (
          <ellipse key={h.id} cy="-30" rx="13" ry="26" transform={`rotate(${(360 / habits.length) * i})`} stroke="var(--gold)"
            fill={habitLog[today]?.[h.id] ? 'var(--accent)' : 'transparent'} style={{ transition: 'fill .5s' }} />
        ))}
        <circle r="11" fill="var(--gold)" />
      </svg>
      <p className="text-center">{count} of {habits.length} petals open today</p>
    </Card>
  )
}

export function Month() {
  const { data, set } = useStore()
  const today = useToday()
  const [y, m] = today.split('-').map(Number)
  const days = Array.from({ length: new Date(y, m, 0).getDate() }, (_, i) => `${today.slice(0, 8)}${String(i + 1).padStart(2, '0')}`)
  const { habits, habitLog } = data
  return (
    <Card title="Habit Month">
      <div className="overflow-x-auto">
        {habits.map((h) => (
          <div key={h.id} className="flex items-center gap-1 mb-1">
            <span className="sticky left-0 w-24 shrink-0 truncate bg-card text-sm">{h.name}</span>
            {days.map((d, i) => (
              <button key={d} disabled={d > today} aria-label={`${h.name}, ${d}`} aria-pressed={Boolean(habitLog[d]?.[h.id])}
                onClick={() => set('habitLog', { [d]: { ...habitLog[d], [h.id]: !habitLog[d]?.[h.id] } })}
                className={`size-7 shrink-0 rounded-md border border-line text-[10px] disabled:opacity-30 ${habitLog[d]?.[h.id] ? 'bg-accent' : ''}`}>{i + 1}</button>
            ))}
          </div>
        ))}
      </div>
    </Card>
  )
}
