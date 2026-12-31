import { useState } from 'react'
import Card from '../../components/Card.jsx'
import AddRow from '../../components/AddRow.jsx'
import { useStore } from '../../state/store.jsx'
import { useToday, weekOf } from '../../state/dates.js'

export default function Habits() {
  const { data, set } = useStore()
  const today = useToday()
  const [editing, setEditing] = useState(false)
  const { habits, habitLog } = data
  const done = (day, id) => Boolean(habitLog[day]?.[id])
  const toggle = (day, id) => set('habitLog', { [day]: { ...habitLog[day], [id]: !done(day, id) } })
  const percent = habits.length ? Math.round((habits.filter((h) => done(today, h.id)).length / habits.length) * 100) : 0

  return (
    <Card title="Habit Tracker">
      <svg viewBox="0 0 120 70" className="mx-auto w-44" role="img" aria-label={`${percent}% of today’s habits done`}>
        <path d="M10 60a50 50 0 0 1 100 0" pathLength="100" fill="none" stroke="var(--line)" strokeWidth="10" strokeLinecap="round" />
        <path d="M10 60a50 50 0 0 1 100 0" pathLength="100" fill="none" stroke="var(--gold)" strokeWidth="10" strokeLinecap="round"
          strokeDasharray={`${percent} 200`} opacity={percent ? 1 : 0} className="transition-all duration-500" />
        <text x="60" y="58" textAnchor="middle" fill="currentColor" className="font-display" fontSize="20">{percent}%</text>
      </svg>

      {habits.map((h) => editing ? (
        <div key={h.id} className="border-t border-line py-2">
          <div className="flex gap-2">
            <input className="field" aria-label="Habit name" value={h.name}
              onChange={(e) => set('habits', habits.map((x) => x.id === h.id ? { ...x, name: e.target.value } : x))} />
            <button className="pill" aria-label={`Delete ${h.name}`}
              onClick={() => window.confirm(`Delete “${h.name}”?`) && set('habits', habits.filter((x) => x.id !== h.id))}>✕</button>
          </div>
          <div className="mt-2 grid grid-cols-7 gap-1 text-center text-xs">
            {weekOf(today).map((day, i) => (
              <label key={day}>{'SMTWTFS'[i]}
                <input type="checkbox" className="check mx-auto block" aria-label={`${h.name}, ${day}`}
                  disabled={day > today} checked={done(day, h.id)} onChange={() => toggle(day, h.id)} />
              </label>
            ))}
          </div>
        </div>
      ) : (
        <label key={h.id} className="flex min-h-10 items-center gap-3">
          <input type="checkbox" className="check" checked={done(today, h.id)} onChange={() => toggle(today, h.id)} />
          {h.name}
        </label>
      ))}

      <AddRow placeholder="New habit" button="+ Add Habit"
        onAdd={(name) => set('habits', [...habits, { id: crypto.randomUUID?.() ?? String(Date.now()), name }])} />
      <button className="pill mt-2" onClick={() => setEditing(!editing)}>{editing ? 'Done editing' : 'Edit the week'}</button>
    </Card>
  )
}
