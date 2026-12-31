import Card from '../../components/Card.jsx'
import AddRow from '../../components/AddRow.jsx'
import { useStore } from '../../state/store.jsx'
import { useToday, weekOf } from '../../state/dates.js'

const newId = () => String(Date.now())
const without = (list, id) => list.filter((x) => x.id !== id)

// Editable table rows with any set of columns
function Rows({ title, field, columns, add, note }) {
  const { data, set } = useStore()
  const list = data[field]
  return (
    <Card title={title}>
      {list.map((row) => (
        <div key={row.id} className="mb-3 flex flex-wrap items-end gap-2 border-b border-line pb-3">
          {columns.map(([key, label, type]) => (
            <label key={key} className="min-w-24 flex-1 text-xs">{label}
              <input type={type ?? 'text'} className="field w-full" value={row[key] ?? ''} onChange={(e) => set(field, list.map((x) => x.id === row.id ? { ...x, [key]: e.target.value } : x))} />
            </label>
          ))}
          {note && <span className="w-full text-sm">{note(row)}</span>}
          <button className="pill" aria-label="Delete row" onClick={() => window.confirm('Delete this row?') && set(field, without(list, row.id))}>✕</button>
        </div>
      ))}
      <button className="pill" onClick={() => set(field, [...list, { id: newId() }])}>{add}</button>
    </Card>
  )
}

export function Products() {
  const today = useToday()
  const note = ({ date }) => {
    if (!date) return ''
    const days = Math.round((Date.parse(date) - Date.parse(today)) / 86400000)
    return days < 0 ? 'Expired' : days <= 30 ? `Expires soon (${days} days)` : `${days} days left`
  }
  return <Rows title="Product expiry" field="products" add="+ Add product" note={note} columns={[['name', 'Product'], ['date', 'Expiry date', 'date']]} />
}

export const Measurements = () => <Rows title="Weekly measurements" field="measurements" add="+ Add week" columns={[['date', 'Date', 'date'], ['weight', 'Weight', 'number'], ['chest', 'Chest', 'number'], ['arm', 'Arm', 'number']]} />

export const VisionRows = () => <Rows title="Vision board rows" field="visions" add="+ Add vision" columns={[['vision', 'Vision'], ['tag', 'Tag'], ['why', 'Why it matters']]} />

function Notes({ title, field, placeholder }) {
  const { data, set } = useStore()
  return (
    <Card title={title}>
      <textarea className="field w-full py-2" rows="4" aria-label={title} placeholder={placeholder} value={data[field]} onChange={(e) => set(field, e.target.value)} />
    </Card>
  )
}
export const SkinNotes = () => <Notes title="Skin notes" field="skinNotes" placeholder="Reactions, what you’re trying…" />
export const Inspo = () => <Notes title="Inspo and aesthetic notes" field="inspo" placeholder="Colors, places, feelings…" />

// Ticks start fresh every Sunday
export function Weekly() {
  const { data, set } = useStore()
  const week = weekOf(useToday())[0]
  return (
    <Card title="Weekly treatments and self-care">
      {[['treatments', 'Weekly treatments'], ['selfcare', 'Self-care']].map(([key, title]) => {
        const list = data.weekly[key]
        return (
          <div key={key} className="mb-4">
            <h3 className="font-display">{title}</h3>
            {list.map((item) => (
              <div key={item.id} className="flex min-h-11 items-center gap-3">
                <input type="checkbox" className="check" aria-label={item.text} checked={Boolean(data.weeklyLog[week]?.[item.id])}
                  onChange={(e) => set('weeklyLog', { [week]: { ...data.weeklyLog[week], [item.id]: e.target.checked } })} />
                <span className="flex-1">{item.text}</span>
                <button className="pill" aria-label={`Delete ${item.text}`} onClick={() => set('weekly', { [key]: without(list, item.id) })}>✕</button>
              </div>
            ))}
            <AddRow placeholder="New item" onAdd={(text) => set('weekly', { [key]: [...list, { id: `${key}${newId()}`, text }] })} />
          </div>
        )
      })}
    </Card>
  )
}
