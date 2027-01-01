import { useEffect, useState } from 'react'
import Card from '../../components/Card.jsx'
import AddRow from '../../components/AddRow.jsx'
import { useStore } from '../../state/store.jsx'
import { useToday, dayKey } from '../../state/dates.js'

const newId = () => String(Date.now())
const shift = (key, n) => { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d + n)) }

export function WeekSpread() {
  const { data, set } = useStore()
  const today = useToday()
  const [offset, setOffset] = useState(0)
  const weekday = new Date(`${today}T12:00`).getDay()
  const monday = shift(today, -((weekday + 6) % 7) + offset * 7)
  const top = data.weekTop[monday] ?? ['', '', '']
  return (
    <Card title="Week spread">
      <div className="mb-2 flex items-center gap-2">
        <button className="pill" aria-label="Previous week" onClick={() => setOffset(offset - 1)}>‹</button>
        <span className="flex-1 text-center text-sm">Week of {monday}</span>
        <button className="pill" aria-label="Next week" onClick={() => setOffset(offset + 1)}>›</button>
      </div>
      <p className="text-sm">Three things that matter this week</p>
      {top.map((v, i) => <input key={i} className="field mt-1 w-full" aria-label={`Week priority ${i + 1}`} value={v} onChange={(e) => set('weekTop', { [monday]: top.map((x, n) => (n === i ? e.target.value : x)) })} />)}
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((name, i) => {
          const day = shift(monday, i), list = data.moves[day] ?? []
          return (
            <div key={day} className={`rounded-2xl border border-line p-3 ${day === today ? 'border-t-4' : ''}`}>
              <b className="font-display">{name} {Number(day.slice(8))}</b> <small>{list.filter((t) => t.done).length} of {list.length} done</small>
              {list.map((t) => (
                <label key={t.id} className="flex min-h-9 items-center gap-2 text-sm">
                  <input type="checkbox" className="check" checked={t.done} onChange={() => set('moves', { [day]: list.map((x) => x.id === t.id ? { ...x, done: !x.done } : x) })} />
                  <span className={`flex-1 ${t.done ? 'line-through opacity-60' : ''}`}>{t.text}</span>
                  <button type="button" className="size-8" aria-label={`Delete ${t.text}`} onClick={() => set('moves', { [day]: list.filter((x) => x.id !== t.id) })}>✕</button>
                </label>
              ))}
              <AddRow placeholder={`${name} task`} button="+" onAdd={(text) => set('moves', { [day]: [...list, { id: newId(), text, done: false }] })} />
            </div>
          )
        })}
      </div>
    </Card>
  )
}

export function Bloom() {
  const { data } = useStore()
  const today = useToday()
  const streak = (id) => {
    let n = 0
    for (let i = data.habitLog[today]?.[id] ? 0 : 1; data.habitLog[shift(today, -i)]?.[id]; i++) n++
    return n
  }
  return (
    <Card title="Habit bloom">
      <p className="text-sm">One circle for each day in a row. Eight is full bloom.</p>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {data.habits.map((h) => {
          const n = streak(h.id)
          return (
            <div key={h.id} className="rounded-2xl border border-line p-2 text-center text-xs">
              <svg viewBox="-30 -30 60 60" className="mx-auto w-16" role="img" aria-label={`${n} days in a row`}>
                {Array.from({ length: 8 }, (_, i) => <circle key={i} cy="-15" r="11" transform={`rotate(${i * 45})`} fill="var(--gold)" fillOpacity={i < n ? 0.65 : 0.08} stroke="var(--gold)" strokeWidth="0.7" />)}
                <text y="4" textAnchor="middle" fontSize="11" fill="currentColor">{n}</text>
              </svg>
              <b className="block truncate">{h.name}</b>{n >= 8 ? 'in full bloom' : 'opening'}
            </div>
          )
        })}
      </div>
    </Card>
  )
}

export function Challenges() {
  const { data, set } = useStore()
  const today = useToday()
  const [form, setForm] = useState({ name: '', rule: '', length: '30' })
  const list = data.challenges
  return (
    <Card title="My challenges">
      {list.map((c) => {
        const days = c.days ?? [], length = c.length ?? 30
        const count = Math.min(length, c.done.length + days.length), did = days.includes(today)
        return (
          <div key={c.id} className="mb-3 rounded-2xl border border-line p-3">
            <div className="flex items-center gap-2"><span className="flex-1"><b>{c.name}</b><small className="block opacity-70">{c.rule}</small></span>
              <button className="pill" aria-label={`Delete ${c.name}`} onClick={() => window.confirm(`Delete “${c.name}”?`) && set('challenges', list.filter((x) => x.id !== c.id))}>✕</button></div>
            <p className="my-1 text-sm">Day {count} of {length}</p>
            <div className="flex flex-wrap gap-1">{Array.from({ length }, (_, i) => <i key={i} className={`size-2.5 rounded-full border border-line ${i < count ? 'bg-accent' : ''}`} />)}</div>
            <button className={`pill mt-2 w-full ${did ? '' : '!bg-accent'}`} disabled={!did && count >= length}
              onClick={() => set('challenges', list.map((x) => x.id === c.id ? { ...x, days: did ? days.filter((d) => d !== today) : [...days, today] } : x))}>{did ? 'Done today ✓ (tap to undo)' : 'I did it today'}</button>
          </div>
        )
      })}
      <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (!form.name.trim()) return; set('challenges', [...list, { id: newId(), name: form.name.trim(), rule: form.rule, length: Number(form.length), done: [], days: [] }]); setForm({ name: '', rule: '', length: '30' }) }}>
        <input className="field" aria-label="Your challenge" placeholder="Your challenge" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className="field" aria-label="The rule" placeholder="The rule (optional)" value={form.rule} onChange={(e) => setForm({ ...form, rule: e.target.value })} />
        <select className="pill" aria-label="How long" value={form.length} onChange={(e) => setForm({ ...form, length: e.target.value })}>{[7, 14, 30, 60].map((n) => <option key={n} value={n}>{n} days</option>)}</select>
        <button className="pill !bg-accent">Start</button>
      </form>
    </Card>
  )
}

export function Thirty() {
  const { data, set } = useStore()
  const today = useToday()
  const { start, tasks, log } = data.thirty
  const day = start ? Math.round((Date.parse(today) - Date.parse(start)) / 86400000) + 1 : 0
  const todays = log[today] ?? {}
  const kept = Object.values(log).filter((d) => tasks.length && tasks.every((t) => d[t.id])).length
  return (
    <Card title="30-day challenge">
      {start ? <><p className="font-display text-3xl">{day > 30 ? 'Finished' : `Day ${day} of 30`}</p><progress className="w-full accent-(--gold)" max="30" value={Math.min(day, 30)} /><p className="text-sm">{kept} full days kept. Miss one and just keep going.</p></>
        : <p>Pick 3 or 4 small habits, then start.</p>}
      {tasks.map((t) => (
        <div key={t.id} className="flex min-h-11 items-center gap-3">
          <input type="checkbox" className="check" aria-label={t.text} disabled={!start || day > 30} checked={Boolean(todays[t.id])} onChange={(e) => set('thirty', { log: { ...log, [today]: { ...todays, [t.id]: e.target.checked } } })} />
          <span className="flex-1">{t.text}</span>
          {!start && <button className="pill" aria-label={`Delete ${t.text}`} onClick={() => set('thirty', { tasks: tasks.filter((x) => x.id !== t.id) })}>✕</button>}
        </div>
      ))}
      {!start && tasks.length < 4 && <AddRow placeholder="Small habit" onAdd={(text) => set('thirty', { tasks: [...tasks, { id: newId(), text }] })} />}
      {start
        ? <button className="pill mt-3" onClick={() => window.confirm('End this challenge? Its daily ticks will be cleared.') && set('thirty', { start: '', log: {} })}>End this challenge</button>
        : <button className="pill !bg-accent mt-3 disabled:opacity-40" disabled={!tasks.length} onClick={() => set('thirty', { start: today, log: {} })}>Start 30 days</button>}
    </Card>
  )
}

const RESETS = { journal: ['Journaling', 'One question, five minutes of writing.'], read: ['Reading', 'A few pages with the phone face down.'], tidy: ['Decluttering', 'One drawer or surface.'], stretch: ['Stretching', 'Gentle, easy stretches.'], meditate: ['Meditation', 'Sit and count your breaths.'], breathe: ['Breathing', 'In 4, hold 4, out 4, hold 4.'] }

export function Resets() {
  const { data, set } = useStore()
  const today = useToday()
  const { picked, done, running } = data.resets
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(id) }, [])
  const left = running ? Math.min(300, Math.max(0, Math.ceil((running.endsAt - now) / 1000))) : 300
  const finish = () => set('resets', { done: { ...done, [today]: [...new Set([...(done[today] ?? []), running.id])] }, running: null })
  return (
    <Card title="5-minute calm resets">
      {running && (
        <div className="mb-3 rounded-2xl border border-line p-3 text-center">
          <b>{RESETS[running.id][0]}</b>
          <p className="font-display text-4xl" role="timer">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</p>
          <button className="pill !bg-accent" onClick={finish}>Mark done</button> <button className="pill" onClick={() => set('resets', { running: null })}>Stop</button>
        </div>
      )}
      <div className="grid grid-cols-2 gap-2">
        {Object.entries(RESETS).map(([id, [name, text]]) => {
          const mine = picked.includes(id)
          return (
            <div key={id} className="rounded-2xl border border-line p-3">
              <b className="block text-sm">{name}{done[today]?.includes(id) && ' ✓'}</b><small className="block opacity-70">{text}</small>
              <div className="mt-2 flex flex-wrap gap-1">
                {mine && <button className="pill !bg-accent" onClick={() => { setNow(Date.now()); set('resets', { running: { id, endsAt: Date.now() + 300000 } }) }}>Start</button>}
                <button className="pill" onClick={() => set('resets', { picked: mine ? picked.filter((x) => x !== id) : [...picked, id] })}>{mine ? 'Remove' : 'Add it'}</button>
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
