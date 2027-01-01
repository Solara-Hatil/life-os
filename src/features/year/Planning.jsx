import { useEffect, useState } from 'react'
import { cached, fetchEvents, forget, preload } from '../journey/gcal.js'
import Card from '../../components/Card.jsx'
import { useStore } from '../../state/store.jsx'
import { useToday, dayKey, weekOf } from '../../state/dates.js'

export function NextMove() {
  const { data, set } = useStore()
  const { text, endsAt, done } = data.next
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(id)
  }, [])
  const left = endsAt ? Math.min(600, Math.max(0, Math.ceil((endsAt - now) / 1000))) : 600
  return (
    <Card title="Next Move">
      <input className="field w-full" aria-label="Next move" placeholder="One small thing to do now" value={text} onChange={(e) => set('next', { text: e.target.value })} />
      <p className="my-2 text-center font-display text-3xl" role="timer">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</p>
      <div className="flex flex-wrap justify-center gap-2">
        <button className="pill" onClick={() => { setNow(Date.now()); set('next', { endsAt: Date.now() + 600000 }) }}>Start 10 min</button>
        <button className="pill" onClick={() => set('next', { endsAt: 0 })}>Reset</button>
        <button className="pill !bg-accent disabled:opacity-40" disabled={!text.trim()} onClick={() => set('next', { text: '', endsAt: 0, done: done + 1 })}>Mark done</button>
      </div>
      <p className="mt-2 text-center text-sm">{done} moves done</p>
    </Card>
  )
}

export function TopThree() {
  const { data, set } = useStore()
  const today = useToday()
  const list = data.top[today] ?? [0, 1, 2].map(() => ({ text: '', done: false }))
  const update = (i, patch) => set('top', { [today]: list.map((x, n) => (n === i ? { ...x, ...patch } : x)) })
  return (
    <Card title="Top Three today">
      {list.map((item, i) => (
        <div key={i} className="mb-2 flex items-center gap-3">
          <input type="checkbox" className="check" aria-label={`Priority ${i + 1} done`} checked={item.done} onChange={() => update(i, { done: !item.done })} />
          <input className="field" aria-label={`Priority ${i + 1}`} placeholder={`Priority ${i + 1}`} value={item.text} onChange={(e) => update(i, { text: e.target.value })} />
        </div>
      ))}
    </Card>
  )
}

const toDate = (key) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d) }

export function Calendar() {
  const { data, set } = useStore()
  const today = useToday()
  const [view, setView] = useState('Month')
  const [day, setDay] = useState(today)
  const date = toDate(day)
  const [events, setEvents] = useState(cached)
  const [status, setStatus] = useState('')
  const id = data.gcalClientId.trim()
  useEffect(() => { if (id) preload() }, [id])
  async function refresh() {
    setStatus('Refreshing…')
    const from = new Date(date.getFullYear(), date.getMonth() - 1, 20)
    const to = new Date(date.getFullYear(), date.getMonth() + 2, 10)
    try { setEvents(await fetchEvents(id, from, to)); setStatus('Google Calendar updated.') } catch (e) { setStatus(e.message) }
  }
  const y = date.getFullYear(), m = date.getMonth()
  const cells = view === 'Week' ? weekOf(day) : [
    ...Array(new Date(y, m, 1).getDay()).fill(null),
    ...Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => dayKey(new Date(y, m, i + 1))),
  ]
  const move = (n) => setDay(dayKey(view === 'Week' ? new Date(y, m, date.getDate() + 7 * n) : new Date(y, m + n, 1)))
  return (
    <Card title={date.toLocaleDateString('en', { month: 'long', year: 'numeric' })}>
      <div className="mb-2 flex gap-2">
        <button className="pill" aria-label="Previous" onClick={() => move(-1)}>‹</button>
        <button className="pill" aria-label="Next" onClick={() => move(1)}>›</button>
        <button className="pill" onClick={() => setDay(today)}>Today</button>
        <button className="pill" onClick={() => setView(view === 'Week' ? 'Month' : 'Week')}>{view === 'Week' ? 'Month' : 'Week'} view</button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {[...'SMTWTFS'].map((c, i) => <b key={i} className="text-xs">{c}</b>)}
        {cells.map((k, i) => k ? (
          <button key={k} aria-label={k} aria-pressed={k === day} onClick={() => setDay(k)}
            className={`h-10 rounded-lg border border-line text-sm ${k === day ? 'bg-accent' : ''} ${k === today ? 'font-bold underline' : ''}`}>
            {toDate(k).getDate()}{data.notes[k] ? ' •' : ''}
            {events[k] && <small className="block truncate px-0.5 text-[9px] leading-none">{events[k].length === 1 ? events[k][0] : `${events[k].length} events`}</small>}
          </button>
        ) : <span key={`blank${i}`} />)}
      </div>
      {events[day] && <ul className="mt-3 text-sm">{events[day].map((e, i) => <li key={i} className="border-l-4 pl-2 mb-1" style={{ borderColor: 'var(--gold)' }}>{e}</li>)}</ul>}
      <div className="mt-3 flex flex-wrap gap-2">
        <button className="pill !bg-accent disabled:opacity-40" disabled={!id} onClick={refresh}>Refresh Google Calendar</button>
        <button className="pill" onClick={() => { forget(); setEvents({}); setStatus('Google events removed from this device.') }}>Disconnect</button>
      </div>
      <p role="status" className="text-sm">{status}</p>
      <details className="text-sm"><summary className="cursor-pointer">Google setup</summary>
        <label className="block">OAuth Client ID<input className="field w-full" value={data.gcalClientId} placeholder="…apps.googleusercontent.com" onChange={(e) => set('gcalClientId', e.target.value)} /></label>
      </details>
      <label className="mt-3 block text-sm">Notes for {day}
        <textarea className="field mt-1 w-full py-2" rows="3" value={data.notes[day] ?? ''} onChange={(e) => set('notes', { [day]: e.target.value })} />
      </label>
    </Card>
  )
}
