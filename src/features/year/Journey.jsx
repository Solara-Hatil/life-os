import Card from '../../components/Card.jsx'
import { useStore } from '../../state/store.jsx'
import { useToday, dayKey } from '../../state/dates.js'

const YEAR = 2027
const DAYS = Array.from({ length: 365 }, (_, i) => dayKey(new Date(YEAR, 0, i + 1)))

export function Cover() {
  const { data, set } = useStore()
  return (
    <section className="rounded-3xl border-2 border-line bg-card px-5 py-10 text-center">
      <p className="font-display text-6xl">{YEAR}</p>
      <input className="field mt-4 w-full text-center font-display" aria-label="Cover title" value={data.cover.title} onChange={(e) => set('cover', { title: e.target.value })} />
      <input className="field mt-2 w-full text-center" aria-label="Word of the year" placeholder="My word of the year" value={data.cover.word} onChange={(e) => set('cover', { word: e.target.value })} />
    </section>
  )
}

export function Glance() {
  const { data } = useStore()
  const today = useToday()
  const passed = DAYS.filter((d) => d <= today).length
  const stats = [['Days passed', passed], ['Days left', 365 - passed], ['Days you showed up', DAYS.filter((d) => data.tracked[d]).length]]
  return (
    <Card title="Year at a glance">
      <div className="grid grid-cols-3 gap-2 text-center">
        {stats.map(([label, n]) => <div key={label}><p className="font-display text-3xl">{n}</p><p className="text-xs">{label}</p></div>)}
      </div>
      <progress className="mt-3 w-full accent-(--gold)" max="365" value={passed} aria-label="Year progress" />
    </Card>
  )
}

export function Tracker365() {
  const { data, set } = useStore()
  const today = useToday()
  return (
    <Card title="365 Days">
      <p className="mb-2 text-sm">Tap a day you showed up. Days unlock as they arrive.</p>
      <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(18px, 1fr))' }}>
        {DAYS.map((d) => (
          <button key={d} aria-label={d} title={d} aria-pressed={Boolean(data.tracked[d])} disabled={d > today}
            onClick={() => set('tracked', { [d]: !data.tracked[d] })}
            className={`aspect-square rounded-sm border border-line disabled:opacity-35 ${data.tracked[d] ? 'bg-accent' : ''}`} />
        ))}
      </div>
    </Card>
  )
}

export function Balance() {
  const { data, set } = useStore()
  const areas = Object.entries(data.areas)
  return (
    <Card title="Flower of Life">
      <svg viewBox="-60 -60 120 120" className="mx-auto w-52" aria-hidden="true">
        <circle r="56" fill="none" stroke="var(--line)" />
        {areas.map(([name, score], i) => (
          <g key={name} transform={`rotate(${i * 45})`}>
            <ellipse cy={-score * 2.8} rx={3 + score} ry={score * 2.8} fill="var(--accent)" fillOpacity="0.7" stroke="var(--gold)" />
          </g>
        ))}
        <circle r="6" fill="var(--gold)" />
      </svg>
      {areas.map(([name, score]) => (
        <label key={name} className="flex min-h-10 items-center gap-3">
          <span className="w-28">{name}</span>
          <input type="range" min="0" max="10" className="min-w-0 flex-1 accent-(--gold)" value={score} onChange={(e) => set('areas', { [name]: Number(e.target.value) })} />
          <span className="w-6 text-right">{score}</span>
        </label>
      ))}
    </Card>
  )
}
