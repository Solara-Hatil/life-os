import { useState } from 'react'
import Card from '../../components/Card.jsx'
import AddRow from '../../components/AddRow.jsx'
import { useStore } from '../../state/store.jsx'
import { useToday } from '../../state/dates.js'

const COLORS = ['#C9917F', '#B03A5B', '#8C6A9E', '#7F9C7A']
const newId = () => crypto.randomUUID?.() ?? String(Date.now())

export default function Todos() {
  const { data, set } = useStore()
  const today = useToday()
  const [color, setColor] = useState(COLORS[0])
  const { todos, routines, routineLog } = data
  const update = (id, patch) => set('todos', todos.map((t) => t.id === id ? { ...t, ...patch } : t))

  return (
    <Card title="Daily Routine and To-Do">
      {todos.map((t) => (
        <div key={t.id} className="flex min-h-11 items-center gap-3 border-l-4 pl-2 mb-1" style={{ borderColor: t.color }}>
          <input type="checkbox" className="check" aria-label={t.text} checked={t.done} onChange={() => update(t.id, { done: !t.done })} />
          <span className={`flex-1 ${t.done ? 'line-through opacity-60' : ''}`}>{t.text}</span>
          <button className="pill" aria-label={`Delete ${t.text}`} onClick={() => set('todos', todos.filter((x) => x.id !== t.id))}>✕</button>
        </div>
      ))}
      <div className="mt-3 flex gap-3">
        {COLORS.map((c, i) => (
          <button key={c} aria-label={`Color ${i + 1}`} aria-pressed={color === c} onClick={() => setColor(c)}
            className={`size-8 rounded-full ${color === c ? 'ring-2 ring-ink' : ''}`} style={{ background: c }} />
        ))}
      </div>
      <AddRow placeholder="New task" onAdd={(text) => set('todos', [...todos, { id: newId(), text, color, done: false }])} />

      {['morning', 'night'].map((time) => (
        <details key={time} className="mt-3 border-t border-line pt-3">
          <summary className="cursor-pointer">{time === 'morning' ? 'Morning routine' : 'Night routine'}</summary>
          {routines[time].map((r) => (
            <div key={r.id} className="flex min-h-11 items-center gap-3">
              <input type="checkbox" className="check" aria-label={r.text} checked={Boolean(routineLog[today]?.[r.id])}
                onChange={(e) => set('routineLog', { [today]: { ...routineLog[today], [r.id]: e.target.checked } })} />
              <span className="flex-1">{r.text}</span>
              <button className="pill" aria-label={`Delete ${r.text}`}
                onClick={() => set('routines', { [time]: routines[time].filter((x) => x.id !== r.id) })}>✕</button>
            </div>
          ))}
          <AddRow placeholder="New step" onAdd={(text) => set('routines', { [time]: [...routines[time], { id: newId(), text }] })} />
        </details>
      ))}
    </Card>
  )
}
