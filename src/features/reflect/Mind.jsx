import { useState } from 'react'
import Card from '../../components/Card.jsx'
import AddRow from '../../components/AddRow.jsx'
import { useStore } from '../../state/store.jsx'
import { useToday } from '../../state/dates.js'

const area = 'field w-full py-2'
const without = (list, id) => list.filter((x) => x.id !== id)

export function Letters() {
  const { data, set } = useStore()
  const today = useToday()
  const [text, setText] = useState('')
  const [date, setDate] = useState('2027-12-31')
  const [openId, setOpenId] = useState(null)
  return (
    <Card title="Letters from future you">
      <textarea className={area} rows="4" aria-label="Letter" placeholder="Dear me…" value={text} onChange={(e) => setText(e.target.value)} />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <label className="text-sm">Open on <input type="date" className="field" min={today} value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <button className="pill !bg-accent disabled:opacity-40" disabled={!text.trim() || !date}
          onClick={() => { set('letters', [...data.letters, { id: String(Date.now()), text, date }]); setText('') }}>Seal letter</button>
      </div>
      {data.letters.map((l) => (
        <div key={l.id} className="mt-3 rounded-2xl border border-line p-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex-1">✉ {l.date > today ? `Sealed until ${l.date}` : `Ready since ${l.date}`}</span>
            {l.date <= today && <button className="pill" onClick={() => setOpenId(openId === l.id ? null : l.id)}>{openId === l.id ? 'Close' : 'Open'}</button>}
            <button className="pill" aria-label="Delete letter" onClick={() => window.confirm('Delete this letter?') && set('letters', without(data.letters, l.id))}>✕</button>
          </div>
          {openId === l.id && <p className="mt-2 whitespace-pre-wrap">{l.text}</p>}
        </div>
      ))}
    </Card>
  )
}

export function Journal() {
  const { data, set } = useStore()
  const today = useToday()
  const past = Object.keys(data.journal).filter((d) => d !== today && data.journal[d]).sort().reverse()
  return (
    <Card title="Journal">
      <textarea className={area} rows="6" aria-label="Today’s entry" placeholder="What happened today?" value={data.journal[today] ?? ''} onChange={(e) => set('journal', { [today]: e.target.value })} />
      {past.map((d) => (
        <details key={d} className="border-t border-line py-2">
          <summary className="cursor-pointer">{d}</summary>
          <textarea className={area} rows="4" aria-label={`Entry for ${d}`} value={data.journal[d]} onChange={(e) => set('journal', { [d]: e.target.value })} />
        </details>
      ))}
    </Card>
  )
}

export function Affirmations() {
  const { data, set } = useStore()
  const today = useToday()
  const [offset, setOffset] = useState(0)
  const list = data.affirmations
  const current = list[(Number(today.replaceAll('-', '')) + offset) % list.length]
  return (
    <Card title="Affirmations">
      <p className="my-3 text-center font-display text-2xl">{current?.text ?? 'Add your first affirmation.'}</p>
      <button className="pill" onClick={() => setOffset(offset + 1)}>Show another</button>
      {list.map((a) => (
        <div key={a.id} className="mt-2 flex items-center gap-2">
          <span className="flex-1 text-sm">{a.text}</span>
          <button className="pill" aria-label={`Delete ${a.text}`} onClick={() => set('affirmations', without(list, a.id))}>✕</button>
        </div>
      ))}
      <AddRow placeholder="New affirmation" onAdd={(text) => set('affirmations', [...list, { id: String(Date.now()), text }])} />
    </Card>
  )
}

export function Countdowns() {
  const { data, set } = useStore()
  const today = useToday()
  const [name, setName] = useState('')
  const [date, setDate] = useState('')
  const daysTo = (d) => Math.round((Date.parse(d) - Date.parse(today)) / 86400000)
  return (
    <Card title="Countdowns">
      {[...data.countdowns].sort((a, b) => a.date.localeCompare(b.date)).map((c) => {
        const n = daysTo(c.date)
        return (
          <div key={c.id} className="mb-2 flex items-center gap-2">
            <span className="flex-1">{c.name}</span>
            <b>{n > 0 ? `${n} ${n === 1 ? 'day' : 'days'}` : n === 0 ? 'Today' : 'Passed'}</b>
            <button className="pill" aria-label={`Delete ${c.name}`} onClick={() => set('countdowns', without(data.countdowns, c.id))}>✕</button>
          </div>
        )
      })}
      <form className="mt-3 flex flex-wrap gap-2" onSubmit={(e) => {
        e.preventDefault()
        if (!name.trim() || !date) return
        set('countdowns', [...data.countdowns, { id: String(Date.now()), name: name.trim(), date }])
        setName(''); setDate('')
      }}>
        <input className="field" aria-label="Event name" placeholder="Event name" value={name} onChange={(e) => setName(e.target.value)} />
        <input type="date" className="field" aria-label="Event date" value={date} onChange={(e) => setDate(e.target.value)} />
        <button className="pill">Add</button>
      </form>
    </Card>
  )
}
