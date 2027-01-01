import { useState } from 'react'
import Card from '../../components/Card.jsx'
import AddRow from '../../components/AddRow.jsx'
import { useStore } from '../../state/store.jsx'
import { useToday } from '../../state/dates.js'

const newId = () => String(Date.now())
const without = (list, id) => list.filter((x) => x.id !== id)
const since = (today, last) => Math.round((Date.parse(today) - Date.parse(last)) / 86400000)
const ROOMS = ['Kitchen', 'Bedroom', 'Bathroom', 'Living room', 'General']

export function Supplements() {
  const { data, set } = useStore()
  const today = useToday()
  const list = data.supplements, log = data.supplementLog[today] ?? {}
  const edit = (id, patch) => set('supplements', list.map((s) => s.id === id ? { ...s, ...patch } : s))
  return (
    <Card title="My supplements">
      <p className="text-sm">{list.filter((s) => log[s.id]).length} of {list.length} taken today. Starts fresh every morning.</p>
      <div className="my-2 grid grid-cols-2 gap-2">
        {list.map((s) => (
          <button key={s.id} aria-pressed={Boolean(log[s.id])} className={`break-words rounded-2xl border border-line p-3 text-left ${log[s.id] ? 'bg-accent' : ''}`}
            onClick={() => set('supplementLog', { [today]: { ...log, [s.id]: !log[s.id] } })}>
            <b className="block">{log[s.id] ? '✓ ' : ''}{s.name}</b><small className="opacity-75">{s.when}</small>
          </button>
        ))}
      </div>
      <details>
        <summary className="cursor-pointer">Change my list</summary>
        {list.map((s) => (
          <div key={s.id} className="mt-2 flex gap-2">
            <input className="field" aria-label="Supplement name" value={s.name} onChange={(e) => edit(s.id, { name: e.target.value })} />
            <input className="field" aria-label={`When: ${s.name}`} placeholder="When" value={s.when ?? ''} onChange={(e) => edit(s.id, { when: e.target.value })} />
            <button className="pill" aria-label={`Delete ${s.name}`} onClick={() => set('supplements', without(list, s.id))}>✕</button>
          </div>
        ))}
        <AddRow placeholder="Add a supplement" onAdd={(name) => set('supplements', [...list, { id: newId(), name }])} />
      </details>
    </Card>
  )
}

export function HomeCare() {
  const { data, set } = useStore()
  const today = useToday()
  const [room, setRoom] = useState('Kitchen')
  const [every, setEvery] = useState('7')
  const chores = data.chores, plants = data.plants
  const done = (c) => Boolean(c.last) && since(today, c.last) < c.every
  const rooms = [...new Set(chores.map((c) => c.room ?? 'General'))]
  return (
    <Card title="My home">
      <p className="text-sm">{chores.filter((c) => !done(c)).length} chores open.</p>
      {rooms.map((r) => (
        <div key={r} className="mt-2 rounded-2xl border border-line p-3">
          <b>{r}</b>
          {chores.filter((c) => (c.room ?? 'General') === r).map((c) => (
            <div key={c.id} className="flex min-h-11 items-center gap-2">
              <input type="checkbox" className="check" aria-label={c.name} checked={done(c)} onChange={() => set('chores', chores.map((x) => x.id === c.id ? { ...x, last: done(c) ? '' : today } : x))} />
              <span className={`min-w-0 flex-1 break-words ${done(c) ? 'line-through opacity-60' : ''}`}>{c.name}<small className="block">{c.every === 1 ? 'Daily' : c.every === 30 ? 'Monthly' : 'Weekly'}</small></span>
              <button className="pill" aria-label={`Delete ${c.name}`} onClick={() => set('chores', without(chores, c.id))}>✕</button>
            </div>
          ))}
        </div>
      ))}
      <div className="mt-3 flex flex-wrap gap-2">
        <select className="pill" aria-label="Room" value={room} onChange={(e) => setRoom(e.target.value)}>{ROOMS.map((r) => <option key={r}>{r}</option>)}</select>
        <select className="pill" aria-label="How often" value={every} onChange={(e) => setEvery(e.target.value)}><option value="1">Daily</option><option value="7">Weekly</option><option value="30">Monthly</option></select>
      </div>
      <AddRow placeholder="Chore" button="Add chore" onAdd={(name) => set('chores', [...chores, { id: newId(), name, room, every: Number(every), last: '' }])} />
      <button className="pill mt-2" disabled={!chores.length} onClick={() => window.confirm('Untick every chore and start a new week?') && set('chores', chores.map((c) => ({ ...c, last: '' })))}>Start a new week</button>
      <h3 className="mt-4 font-display text-lg">Plants</h3>
      {plants.map((p) => {
        const left = p.last ? p.every - since(today, p.last) : 0
        return (
          <div key={p.id} className="flex flex-wrap items-center gap-2 border-t border-line py-2">
            <span className="min-w-0 flex-1 break-words">{p.name}<small className="block">{left <= 0 ? 'Water today' : `In ${left} days`} · every {p.every} days</small></span>
            <button className="pill" disabled={p.last === today} onClick={() => set('plants', plants.map((x) => x.id === p.id ? { ...x, last: today } : x))}>Watered</button>
            <button className="pill" aria-label={`Delete ${p.name}`} onClick={() => set('plants', without(plants, p.id))}>✕</button>
          </div>
        )
      })}
      <Plant add={(name, days) => set('plants', [...plants, { id: newId(), name, every: days, last: '' }])} />
    </Card>
  )
}

function Plant({ add }) {
  const [name, setName] = useState('')
  const [days, setDays] = useState('7')
  return (
    <form className="mt-2 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return; add(name.trim(), Math.max(1, Number(days) || 7)); setName('') }}>
      <input className="field" aria-label="Plant" placeholder="Plant" value={name} onChange={(e) => setName(e.target.value)} />
      <label className="flex items-center gap-1 text-sm">every<input type="number" min="1" className="field !w-20 !flex-none" value={days} onChange={(e) => setDays(e.target.value)} />days</label>
      <button className="pill">Add plant</button>
    </form>
  )
}
