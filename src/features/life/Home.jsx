import Card from '../../components/Card.jsx'
import AddRow from '../../components/AddRow.jsx'
import { useStore } from '../../state/store.jsx'
import { useToday } from '../../state/dates.js'

const without = (list, id) => list.filter((x) => x.id !== id)
const newId = () => String(Date.now())

export function Meals() {
  const { data, set } = useStore()
  return (
    <Card title="Meal Plan">
      {['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((day) => (
        <details key={day} className="border-t border-line py-2">
          <summary className="cursor-pointer py-1">{day}</summary>
          {['Breakfast', 'Lunch', 'Dinner'].map((meal) => (
            <label key={meal} className="mt-2 flex items-center gap-2 text-sm"><span className="w-20">{meal}</span>
              <input className="field" value={data.meals[day]?.[meal] ?? ''} onChange={(e) => set('meals', { [day]: { ...data.meals[day], [meal]: e.target.value } })} />
            </label>
          ))}
        </details>
      ))}
    </Card>
  )
}

export function HomeCare() {
  const { data, set } = useStore()
  const today = useToday()
  const list = data.chores
  const due = (c) => !c.last || (Date.parse(today) - Date.parse(c.last)) / 86400000 >= c.every
  const update = (id, patch) => set('chores', list.map((c) => c.id === id ? { ...c, ...patch } : c))
  return (
    <Card title="Home Care">
      {list.map((c) => (
        <div key={c.id} className="mb-2 flex flex-wrap items-center gap-2">
          <span className="flex-1">{c.name}<small className="block opacity-70">{due(c) ? 'Due now' : `Done ${c.last}`}</small></span>
          <select className="pill" aria-label={`How often: ${c.name}`} value={c.every} onChange={(e) => update(c.id, { every: Number(e.target.value) })}>
            <option value="1">Daily</option><option value="7">Weekly</option><option value="30">Monthly</option>
          </select>
          <button className="pill" disabled={c.last === today} onClick={() => update(c.id, { last: today })}>Done</button>
          <button className="pill" aria-label={`Delete ${c.name}`} onClick={() => set('chores', without(list, c.id))}>✕</button>
        </div>
      ))}
      <AddRow placeholder="New chore" onAdd={(name) => set('chores', [...list, { id: newId(), name, every: 7, last: '' }])} />
    </Card>
  )
}

export function Spaces() {
  const { data, set } = useStore()
  const list = data.spaces
  const update = (id, patch) => set('spaces', list.map((s) => s.id === id ? { ...s, ...patch } : s))
  return (
    <Card title="My Spaces">
      {list.map((s) => (
        <details key={s.id} className="border-t border-line py-2">
          <summary className="cursor-pointer py-1">{s.name}</summary>
          <textarea className="field w-full py-2" rows="3" aria-label={`${s.name} notes`} placeholder="Notes" value={s.notes} onChange={(e) => update(s.id, { notes: e.target.value })} />
          {s.items.map((i) => (
            <div key={i.id} className="flex min-h-11 items-center gap-3">
              <input type="checkbox" className="check" aria-label={i.text} checked={i.done} onChange={() => update(s.id, { items: s.items.map((x) => x.id === i.id ? { ...x, done: !x.done } : x) })} />
              <span className="flex-1">{i.text}</span>
              <button className="pill" aria-label={`Delete ${i.text}`} onClick={() => update(s.id, { items: without(s.items, i.id) })}>✕</button>
            </div>
          ))}
          <AddRow placeholder="New item" onAdd={(text) => update(s.id, { items: [...s.items, { id: newId(), text, done: false }] })} />
          <button className="pill mt-2" onClick={() => window.confirm(`Delete the space “${s.name}”?`) && set('spaces', without(list, s.id))}>Delete space</button>
        </details>
      ))}
      <AddRow placeholder="Name a new space" button="Create" onAdd={(name) => set('spaces', [...list, { id: newId(), name, notes: '', items: [] }])} />
    </Card>
  )
}
