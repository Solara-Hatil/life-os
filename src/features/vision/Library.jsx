import { useState } from 'react'
import Card from '../../components/Card.jsx'
import AddRow from '../../components/AddRow.jsx'
import { useStore } from '../../state/store.jsx'
import { useToday, dayKey } from '../../state/dates.js'

const without = (list, id) => list.filter((x) => x.id !== id)

export function streakOf(habitLog, today) {
  const active = (k) => Object.values(habitLog[k] ?? {}).some(Boolean)
  const [y, m, d] = today.split('-').map(Number)
  let count = 0
  // Today can still be empty without breaking yesterday's streak
  for (let i = active(today) ? 0 : 1; active(dayKey(new Date(y, m - 1, d - i))); i++) count++
  return count
}

export function Badges() {
  const { data } = useStore()
  const today = useToday()
  const streak = streakOf(data.habitLog, today)
  const badges = [
    ['First step', streak >= 1 || Object.values(data.habitLog).some((d) => Object.values(d).some(Boolean))],
    ['7-day streak', streak >= 7], ['30-day streak', streak >= 30],
    ['Hydrated', Object.values(data.water).some((n) => n >= 8)],
    ['Challenge complete', data.challenges.some((c) => c.done.length + (c.days?.length ?? 0) >= (c.length ?? 30))],
    ['5 books read', data.books.filter((b) => b.status === 'Finished').length >= 5],
    ['10 good moments', data.moments.length >= 10],
    ['30 CE hours', data.ceHours >= 30],
  ]
  return (
    <Card title="Badges and streak">
      <p className="mb-3 font-display text-3xl">{streak} day streak</p>
      <div className="grid grid-cols-2 gap-2">
        {badges.map(([name, earned]) => (
          <div key={name} className={`rounded-2xl border border-line p-3 text-center text-sm ${earned ? 'bg-accent' : 'opacity-50'}`}>{earned ? '★' : '☆'} {name}</div>
        ))}
      </div>
    </Card>
  )
}

export function Learning() {
  const { data, set } = useStore()
  const list = data.courses
  return (
    <Card title="My Learning">
      {list.map((c) => (
        <div key={c.id} className="mb-2 flex items-center gap-3">
          <input type="checkbox" className="check" aria-label={`${c.name} finished`} checked={c.done} onChange={() => set('courses', list.map((x) => x.id === c.id ? { ...x, done: !x.done } : x))} />
          <span className={`flex-1 ${c.done ? 'line-through opacity-60' : ''}`}>{c.name}</span>
          <button className="pill" aria-label={`Delete ${c.name}`} onClick={() => set('courses', without(list, c.id))}>✕</button>
        </div>
      ))}
      <AddRow placeholder="Course or study task" onAdd={(name) => set('courses', [...list, { id: String(Date.now()), name, done: false }])} />
      <p className="mt-4 mb-2">CE hours: {data.ceHours} of 30</p>
      <div className="grid grid-cols-6 gap-1">
        {Array.from({ length: 30 }, (_, i) => (
          <button key={i} aria-label={`Hour ${i + 1}`} aria-pressed={i < data.ceHours}
            onClick={() => set('ceHours', data.ceHours === i + 1 ? i : i + 1)}
            className={`h-9 rounded-lg border border-line text-xs ${i < data.ceHours ? 'bg-accent' : ''}`}>{i + 1}</button>
        ))}
      </div>
    </Card>
  )
}

export function Shelf() {
  const { data, set } = useStore()
  const list = data.books
  return (
    <Card title="Reading Shelf">
      {list.map((b) => (
        <div key={b.id} className="mb-2 flex flex-wrap items-center gap-2 border-l-4 pl-2" style={{ borderColor: 'var(--gold)' }}>
          <span className="flex-1">{b.title}</span>
          <select className="pill" aria-label={`Status of ${b.title}`} value={b.status} onChange={(e) => set('books', list.map((x) => x.id === b.id ? { ...x, status: e.target.value } : x))}>
            {['To read', 'Reading', 'Finished'].map((s) => <option key={s}>{s}</option>)}
          </select>
          <button className="pill" aria-label={`Delete ${b.title}`} onClick={() => set('books', without(list, b.id))}>✕</button>
        </div>
      ))}
      <AddRow placeholder="Book title" onAdd={(title) => set('books', [...list, { id: String(Date.now()), title, status: 'To read' }])} />
    </Card>
  )
}

export function Moments() {
  const { data, set } = useStore()
  const today = useToday()
  const [picked, setPicked] = useState(null)
  const list = data.moments
  const shown = list.find((m) => m.id === picked)
  return (
    <Card title="Moments Jar">
      <p>{list.length} {list.length === 1 ? 'moment' : 'moments'} in the jar</p>
      <AddRow placeholder="A good moment" button="Drop in" onAdd={(text) => set('moments', [...list, { id: String(Date.now()), text, date: today }])} />
      <button className="pill !bg-accent mt-3 disabled:opacity-40" disabled={!list.length} onClick={() => setPicked(list[Math.floor(Math.random() * list.length)].id)}>Pull one out</button>
      {shown && (
        <div className="mt-3 rounded-2xl border border-line p-3">
          <p>{shown.text}</p><p className="text-sm opacity-70">{shown.date}</p>
          <button className="pill mt-2" onClick={() => window.confirm('Delete this moment?') && set('moments', without(list, shown.id))}>Delete</button>
        </div>
      )}
    </Card>
  )
}
