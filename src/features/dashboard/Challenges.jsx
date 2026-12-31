import Card from '../../components/Card.jsx'
import AddRow from '../../components/AddRow.jsx'
import { useStore } from '../../state/store.jsx'

export default function Challenges() {
  const { data, set } = useStore()
  const list = data.challenges
  const toggle = (id, n) => set('challenges', list.map((c) => c.id !== id ? c :
    { ...c, done: c.done.includes(n) ? c.done.filter((x) => x !== n) : [...c.done, n] }))
  return (
    <Card title="30-Day Challenges">
      {list.map((c) => (
        <div key={c.id} className="mb-4">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span>{c.name} · {c.done.length}/30</span>
            <button className="pill" aria-label={`Delete ${c.name}`} onClick={() => window.confirm(`Delete “${c.name}”?`) && set('challenges', list.filter((x) => x.id !== c.id))}>✕</button>
          </div>
          <div className="grid grid-cols-6 gap-1">
            {Array.from({ length: 30 }, (_, i) => (
              <button key={i} aria-pressed={c.done.includes(i + 1)} onClick={() => toggle(c.id, i + 1)}
                className={`h-9 rounded-lg border border-line text-xs ${c.done.includes(i + 1) ? 'bg-accent' : ''}`}>{i + 1}</button>
            ))}
          </div>
        </div>
      ))}
      <AddRow placeholder="New challenge" onAdd={(name) => set('challenges', [...list, { id: String(Date.now()), name, done: [] }])} />
    </Card>
  )
}
