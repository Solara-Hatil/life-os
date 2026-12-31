import Card from '../../components/Card.jsx'
import AddRow from '../../components/AddRow.jsx'
import { useStore } from '../../state/store.jsx'
import { useToday } from '../../state/dates.js'

const NAMES = { hair: 'Hair care', face: 'Face care', body: 'Body care', full: 'Full-body care' }

export default function Care() {
  const { data, set } = useStore()
  const today = useToday()
  return (
    <Card title="Care Routines">
      {Object.entries(NAMES).map(([key, name]) => {
        const list = data.care[key]
        return (
          <details key={key} className="border-t border-line py-2">
            <summary className="cursor-pointer py-1">{name}</summary>
            {list.map((r) => (
              <div key={r.id} className="flex min-h-11 items-center gap-3">
                <input type="checkbox" className="check" aria-label={r.text} checked={Boolean(data.careLog[today]?.[r.id])}
                  onChange={(e) => set('careLog', { [today]: { ...data.careLog[today], [r.id]: e.target.checked } })} />
                <span className="flex-1">{r.text}</span>
                <button className="pill" aria-label={`Delete ${r.text}`} onClick={() => set('care', { [key]: list.filter((x) => x.id !== r.id) })}>✕</button>
              </div>
            ))}
            <AddRow placeholder="New step" onAdd={(text) => set('care', { [key]: [...list, { id: `${key}${Date.now()}`, text }] })} />
          </details>
        )
      })}
    </Card>
  )
}
