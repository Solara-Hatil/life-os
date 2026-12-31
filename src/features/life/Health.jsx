import { useEffect, useState } from 'react'
import Card from '../../components/Card.jsx'
import AddRow from '../../components/AddRow.jsx'
import { useStore } from '../../state/store.jsx'
import { useToday, dayKey, weekOf } from '../../state/dates.js'
import { MOODS } from '../dashboard/Pixels.jsx'

// Seconds since `start`, ticking while start is set
function useElapsed(start) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    if (!start) return
    setNow(Date.now())
    const id = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(id)
  }, [start])
  return start ? Math.max(0, Math.floor((now - start) / 1000)) : 0
}

export function Breathe() {
  const [start, setStart] = useState(0)
  const t = useElapsed(start)
  const phase = Math.floor(t / 4) % 4
  return (
    <Card title="Breathe">
      <div className="grid h-40 place-items-center">
        <div className="size-32 rounded-full border-2 border-line bg-accent motion-reduce:!scale-100"
          style={{ scale: start && phase < 2 ? '1' : '0.55', transition: 'scale 4s linear' }} />
      </div>
      <p className="text-center font-display text-2xl" role="status">{start ? `${['Breathe in', 'Hold', 'Breathe out', 'Hold'][phase]}` : 'Box breathing, 4 counts each'}</p>
      {start > 0 && <p className="text-center">{4 - (t % 4)}</p>}
      <button className="pill mx-auto mt-2 block" onClick={() => setStart(start ? 0 : Date.now())}>{start ? 'Stop' : 'Start'}</button>
    </Card>
  )
}

export function ScreenBreak() {
  const [start, setStart] = useState(0)
  const t = useElapsed(start)
  const cycle = t % 1220 // 20 minutes of work, then 20 seconds of rest
  const resting = cycle >= 1200
  const left = resting ? 1220 - cycle : 1200 - cycle
  return (
    <Card title="Screen Break">
      <p role="status">{!start ? 'Every 20 minutes, look about 6 metres away for 20 seconds.' : resting ? 'Look into the distance now.' : 'Next break in'}</p>
      {start > 0 && <p className="font-display text-4xl">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</p>}
      <button className="pill mt-2" onClick={() => setStart(start ? 0 : Date.now())}>{start ? 'Stop' : 'Start'}</button>
      <p className="mt-2 text-xs">Runs while this folder is open, without sound or notifications.</p>
    </Card>
  )
}

export function Supplements() {
  const { data, set } = useStore()
  const today = useToday()
  const list = data.supplements
  return (
    <Card title="Supplements">
      {list.map((s) => (
        <div key={s.id} className="flex min-h-11 items-center gap-3">
          <input type="checkbox" className="check" aria-label={`${s.name} taken`} checked={Boolean(data.supplementLog[today]?.[s.id])}
            onChange={(e) => set('supplementLog', { [today]: { ...data.supplementLog[today], [s.id]: e.target.checked } })} />
          <span className="flex-1">{s.name}</span>
          <button className="pill" aria-label={`Delete ${s.name}`} onClick={() => set('supplements', list.filter((x) => x.id !== s.id))}>✕</button>
        </div>
      ))}
      <AddRow placeholder="Name" onAdd={(name) => set('supplements', [...list, { id: String(Date.now()), name }])} />
    </Card>
  )
}

export function Workout() {
  const { data, set } = useStore()
  const today = useToday()
  const month = today.slice(0, 7)
  const km = data.walking[month] ?? ''
  return (
    <Card title="Workout Week">
      {weekOf(today).map((day, i) => {
        const name = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][i]
        return (
          <div key={name} className="mb-2 flex items-center gap-2">
            <span className={`w-10 ${day === today ? 'font-bold underline' : ''}`}>{name}</span>
            <input className="field" aria-label={`${name} workout`} placeholder="Rest" value={data.workouts[name] ?? ''} onChange={(e) => set('workouts', { [name]: e.target.value })} />
            <input type="checkbox" className="check" aria-label={`${name} done`} disabled={day > today} checked={Boolean(data.workoutDone[day])} onChange={(e) => set('workoutDone', { [day]: e.target.checked })} />
          </div>
        )
      })}
      <p className="mt-4 mb-1">Walking this month</p>
      <div className="flex gap-2">
        {[['Walked (km)', km, (v) => set('walking', { [month]: v })], ['Goal (km)', data.walkGoal, (v) => set('walkGoal', v)]].map(([label, value, save]) => (
          <label key={label} className="min-w-0 flex-1 text-sm">{label}<input type="number" min="0" step="any" className="field w-full" value={value} onChange={(e) => save(e.target.value)} /></label>
        ))}
      </div>
      <progress className="mt-2 w-full accent-(--gold)" aria-label="Walking goal" max={Number(data.walkGoal) || 1} value={Number(km) || 0} />
    </Card>
  )
}

export function MoodMonth() {
  const { data, set } = useStore()
  const today = useToday()
  const [y, m] = today.split('-').map(Number)
  const days = Array.from({ length: new Date(y, m, 0).getDate() }, (_, i) => dayKey(new Date(y, m - 1, i + 1)))
  return (
    <Card title="Mood Month">
      <p className="mb-2 text-sm">Tap a day to change its colour. It matches Year in Pixels.</p>
      <div className="grid grid-cols-7 gap-1">
        {days.map((d, i) => (
          <button key={d} disabled={d > today} aria-label={`${d}: ${MOODS[data.pixels[d] - 1]?.[0] ?? 'not set'}`}
            onClick={() => set('pixels', { [d]: ((data.pixels[d] ?? 0) + 1) % 6 })}
            className="h-10 rounded-lg border border-line text-sm disabled:opacity-30" style={{ background: MOODS[data.pixels[d] - 1]?.[1] }}>{i + 1}</button>
        ))}
      </div>
      <p className="mt-2 text-xs">{MOODS.map(([name, c]) => <span key={name} className="mr-3"><i className="mr-1 inline-block size-3 rounded-full" style={{ background: c }} />{name}</span>)}</p>
    </Card>
  )
}

export function Cycle() {
  const { data, set } = useStore()
  const today = useToday()
  const [date, setDate] = useState('')
  const starts = [...data.cycle].sort()
  const gaps = starts.slice(1).map((d, i) => (Date.parse(d) - Date.parse(starts[i])) / 86400000).filter((n) => n >= 15 && n <= 60).slice(-6)
  const average = gaps.length ? Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length) : 0
  const next = average ? new Date(Date.parse(starts.at(-1)) + average * 86400000).toISOString().slice(0, 10) : ''
  return (
    <Card title="Cycle Rhythm">
      <p className="rounded-xl border border-line p-3 text-sm">Not medical advice. Estimates can be wrong. Don’t use them for contraception, fertility planning or diagnosis. See a doctor about changes that concern you.</p>
      <p className="my-3">{average ? `Average cycle: ${average} days. Next period estimated around ${next}.` : 'Log at least two start dates, 15 to 60 days apart, to see an estimate.'}</p>
      <div className="flex gap-2">
        <input type="date" className="field" aria-label="Period start date" max={today} value={date} onChange={(e) => setDate(e.target.value)} />
        <button className="pill" disabled={!date || date > today} onClick={() => { if (!starts.includes(date)) set('cycle', [...starts, date]); setDate('') }}>Log start</button>
      </div>
      {starts.slice().reverse().map((d) => (
        <div key={d} className="mt-2 flex items-center justify-between"><span>{d}</span>
          <button className="pill" aria-label={`Delete ${d}`} onClick={() => set('cycle', starts.filter((x) => x !== d))}>✕</button>
        </div>
      ))}
    </Card>
  )
}
