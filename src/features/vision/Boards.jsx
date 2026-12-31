import { useState } from 'react'
import Card from '../../components/Card.jsx'
import AddRow from '../../components/AddRow.jsx'
import { useStore } from '../../state/store.jsx'
import { useToday } from '../../state/dates.js'

const LINES = [0, 1, 2, 3, 4].flatMap((i) => [[0, 1, 2, 3, 4].map((j) => i * 5 + j), [0, 1, 2, 3, 4].map((j) => j * 5 + i)])
  .concat([[0, 6, 12, 18, 24], [4, 8, 12, 16, 20]])

export function Bingo() {
  const { data, set } = useStore()
  const [editing, setEditing] = useState(false)
  const { texts, done } = data.bingo
  const marked = (i) => i === 12 || Boolean(done[i])
  const wins = LINES.filter((line) => line.every(marked)).length
  return (
    <Card title="Year Bingo">
      <div className="grid grid-cols-5 gap-1">
        {Array.from({ length: 25 }, (_, i) => i === 12 ? <div key={i} className="grid aspect-square place-items-center rounded-lg bg-accent text-xl">★</div>
          : editing ? <textarea key={i} aria-label={`Square ${i + 1}`} className="aspect-square min-w-0 resize-none rounded-lg border border-line bg-page p-1 text-[11px]"
              value={texts[i] ?? ''} onChange={(e) => set('bingo', { texts: { ...texts, [i]: e.target.value } })} />
          : <button key={i} aria-pressed={marked(i)} disabled={!texts[i]} onClick={() => set('bingo', { done: { ...done, [i]: !done[i] } })}
              className={`aspect-square overflow-hidden break-words rounded-lg border border-line p-1 text-[11px] ${marked(i) ? 'bg-accent' : ''}`}>{texts[i]}</button>)}
      </div>
      <p className="my-2" role="status">{wins} {wins === 1 ? 'line' : 'lines'} completed</p>
      <button className="pill" onClick={() => setEditing(!editing)}>{editing ? 'Done editing' : 'Edit squares'}</button>
    </Card>
  )
}

export function Scenes() {
  const { data, set } = useStore()
  const [kind, setKind] = useState('rain')
  const list = data.scenes
  return (
    <Card title="Living Scenes">
      {list.map((s) => (
        <div key={s.id} className={`scene scene-${s.kind}`}>
          <p className="relative font-display text-xl">{s.text}</p>
          <button className="absolute right-2 top-2 size-8" aria-label={`Delete ${s.text}`} onClick={() => set('scenes', list.filter((x) => x.id !== s.id))}>✕</button>
        </div>
      ))}
      <label className="text-sm">Scene <select className="pill" value={kind} onChange={(e) => setKind(e.target.value)}>
        <option value="rain">Rain</option><option value="stars">Stars</option><option value="dawn">Dawn</option>
      </select></label>
      <AddRow placeholder="A dream in a few words" onAdd={(text) => set('scenes', [...list, { id: String(Date.now()), text, kind }])} />
    </Card>
  )
}

function Trip({ trip, update, remove }) {
  const { currency } = useStore().data.money
  const today = useToday()
  const [back, setBack] = useState(false)
  const days = trip.date ? Math.round((Date.parse(trip.date) - Date.parse(today)) / 86400000) : null
  const num = (label, key) => (
    <label className="min-w-0 flex-1 text-sm">{label}
      <input type="number" min="0" className="field w-full" value={trip[key]} onChange={(e) => update({ [key]: e.target.value })} />
    </label>
  )
  return (
    <div key={String(back)} className="flip mb-3 rounded-2xl border border-line p-3">
      <div className="mb-2 flex items-center gap-2">
        <b className="flex-1">{trip.name}{back && ' · packing'}</b>
        <button className="pill" onClick={() => setBack(!back)}>Flip</button>
        <button className="pill" aria-label={`Delete ${trip.name}`} onClick={remove}>✕</button>
      </div>
      {back ? (
        <>
          {trip.packing.map((p) => (
            <label key={p.id} className="flex min-h-10 items-center gap-3">
              <input type="checkbox" className="check" checked={p.done} onChange={() => update({ packing: trip.packing.map((x) => x.id === p.id ? { ...x, done: !x.done } : x) })} />{p.text}
            </label>
          ))}
          <AddRow placeholder="Pack this" onAdd={(text) => update({ packing: [...trip.packing, { id: String(Date.now()), text, done: false }] })} />
        </>
      ) : (
        <>
          <label className="text-sm">Date <input type="date" className="field" value={trip.date} onChange={(e) => update({ date: e.target.value })} /></label>
          <p className="my-2">{days === null ? 'No date yet' : days > 0 ? `${days} ${days === 1 ? 'day' : 'days'} to go` : days === 0 ? 'Today' : 'Date passed'}</p>
          <div className="flex gap-2">{num(`Budget (${currency})`, 'budget')}{num(`Saved (${currency})`, 'saved')}</div>
          <progress className="mt-2 w-full accent-(--gold)" aria-label="Budget saved" max={Number(trip.budget) || 1} value={Number(trip.saved) || 0} />
        </>
      )}
    </div>
  )
}

export function Trips() {
  const { data, set } = useStore()
  const list = data.trips
  return (
    <Card title="Trip Cards">
      {list.map((t) => <Trip key={t.id} trip={t}
        update={(patch) => set('trips', list.map((x) => x.id === t.id ? { ...x, ...patch } : x))}
        remove={() => window.confirm(`Delete “${t.name}”?`) && set('trips', list.filter((x) => x.id !== t.id))} />)}
      <AddRow placeholder="Where to?" onAdd={(name) => set('trips', [...list, { id: String(Date.now()), name, date: '', budget: '', saved: '', packing: [] }])} />
    </Card>
  )
}
