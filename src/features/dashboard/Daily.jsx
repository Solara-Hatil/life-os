import Card from '../../components/Card.jsx'
import { useStore } from '../../state/store.jsx'
import { useToday } from '../../state/dates.js'

export default function Daily() {
  const { data, set } = useStore()
  const today = useToday()
  const glasses = data.water[today] ?? 0
  const pours = data.pours[today] ?? []
  const moves = data.movement[today] ?? 0
  const water = (total, history) => { set('water', { [today]: total }); set('pours', { [today]: history }) }
  const pour = (n) => water(glasses + n, [...pours, n])

  return (
    <Card title="Daily Tracker">
      <svg viewBox="0 0 80 100" className="mx-auto w-20" aria-hidden="true">
        <clipPath id="glass"><path d="M10 5h60l-8 90H18z" /></clipPath>
        <g clipPath="url(#glass)">
          <rect width="80" height="90" fill="#6FA8C9" className="transition-transform duration-700 motion-reduce:transition-none"
            style={{ transform: `translateY(${95 - (Math.min(glasses, 8) / 8) * 85}px)` }} />
        </g>
        <path d="M10 5h60l-8 90H18z" fill="none" stroke="var(--gold)" strokeWidth="2" />
      </svg>
      <p className="my-2 text-center" role="status">{glasses} of 8 glasses</p>
      <div className="flex flex-wrap justify-center gap-2">
        <button className="pill !bg-accent" onClick={() => pour(1)}>+ Glass</button>
        <button className="pill !bg-accent" onClick={() => pour(2)}>+ Bottle (2)</button>
        <button className="pill disabled:opacity-40" disabled={!pours.length} onClick={() => water(glasses - pours.at(-1), pours.slice(0, -1))}>Undo</button>
        <button className="pill" onClick={() => water(0, [])}>Reset</button>
      </div>
      <label className="mt-4 flex items-center gap-3">Sleep (hours)
        <input type="number" min="0" max="24" step="0.5" className="field" value={data.sleep[today] ?? ''}
          onChange={(e) => set('sleep', { [today]: e.target.value })} />
      </label>
      <div className="mt-3 flex items-center gap-2">
        <span className="flex-1">Movement: {moves} min</span>
        <button className="pill" onClick={() => set('movement', { [today]: moves + 10 })}>+10 min</button>
        <button className="pill disabled:opacity-40" disabled={!moves} onClick={() => set('movement', { [today]: moves - 10 })}>Undo</button>
      </div>
    </Card>
  )
}
