import Card from '../../components/Card.jsx'
import { useStore } from '../../state/store.jsx'
import { useToday, weekOf } from '../../state/dates.js'

const average = (areas) => (Object.values(areas).reduce((a, b) => a + b, 0) / Object.values(areas).length).toFixed(1)

export function Sunday() {
  const { data, set } = useStore()
  const week = weekOf(useToday())[0]
  const saved = data.checkins[week]
  const win = data.wins[week] ?? saved?.win ?? ''
  const { goals } = data
  return (
    <Card title="Sunday check-in">
      <p className="text-sm">Week of {week}</p>
      {goals.map((g) => (
        <label key={g.id} className="mt-2 block text-sm">{g.name} {g.target && `(target ${g.target})`}
          <input type="number" className="field w-full" value={g.current} onChange={(e) => set('goals', goals.map((x) => x.id === g.id ? { ...x, current: e.target.value } : x))} />
        </label>
      ))}
      {!goals.length && <p className="text-sm">Add big goals in Journey to track their numbers here.</p>}
      {Object.entries(data.areas).map(([name, score]) => (
        <label key={name} className="flex min-h-10 items-center gap-2 text-sm"><span className="w-24 shrink-0">{name}</span>
          <input type="range" min="0" max="10" className="min-w-0 flex-1 accent-(--gold)" value={score} onChange={(e) => set('areas', { [name]: Number(e.target.value) })} /><span className="w-5 text-right">{score}</span>
        </label>
      ))}
      <label className="mt-2 block text-sm">Win of the week<input className="field w-full" value={win} onChange={(e) => set('wins', { [week]: e.target.value })} /></label>
      <button className="pill !bg-accent mt-3" onClick={() => set('checkins', { [week]: { areas: data.areas, win, goals: goals.map(({ name, current }) => ({ name, current })) } })}>{saved ? 'Update this week' : 'Save check-in'}</button>
    </Card>
  )
}

export function History() {
  const { data, set } = useStore()
  const rows = Object.entries(data.checkins).sort().reverse()
  const wins = [...rows.filter(([, c]) => c.win).map(([date, c]) => [date, c.win]), ...data.moments.filter((m) => m.tag === 'Win').map((m) => [m.date, m.text])].sort((a, b) => b[0].localeCompare(a[0]))
  const table = (head, body) => (
    <table className="mb-4 w-full table-fixed break-words text-left text-sm">
      <thead><tr>{head.map((h) => <th key={h} className="border-b border-line py-1">{h}</th>)}</tr></thead>
      <tbody>{body}</tbody>
    </table>
  )
  const cell = 'border-b border-line py-1 pr-1 align-top'
  return (
    <Card title="Wins jar and history">
      {wins.length ? table(['Date', 'Win'], wins.map(([d, text], i) => <tr key={i}><td className={cell}>{d}</td><td className={cell}>{text}</td></tr>)) : <p className="text-sm">Your weekly wins will collect here.</p>}
      {rows.length > 0 && table(['Week', 'Goal numbers', 'Life average'], rows.map(([w, c]) => (
        <tr key={w}><td className={cell}>{w}</td><td className={cell}>{c.goals?.map((g) => `${g.name}: ${g.current || 0}`).join(', ') || '–'}</td><td className={cell}>{average(c.areas)}</td></tr>
      )))}
      <div className="flex items-center gap-2"><span className="text-sm">Card look</span>
        {[['Normal', false], ['Sleek', true]].map(([name, v]) => <button key={name} aria-pressed={data.look.sleek === v} className={`pill ${data.look.sleek === v ? '!bg-accent' : ''}`} onClick={() => set('look', { sleek: v })}>{name}</button>)}
      </div>
    </Card>
  )
}
