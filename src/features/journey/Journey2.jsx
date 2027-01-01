import { useState } from 'react'
import Card from '../../components/Card.jsx'
import AddRow from '../../components/AddRow.jsx'
import { useStore } from '../../state/store.jsx'
import { useToday, dayKey, weekOf } from '../../state/dates.js'
import { streakOf } from '../vision/Library.jsx'
import { MOODS } from '../dashboard/Pixels.jsx'

const YEAR = 2027
const DAYS = Array.from({ length: 365 }, (_, i) => dayKey(new Date(YEAR, 0, i + 1)))
const newId = () => String(Date.now())
const pct = (g) => Number(g.target) > 0 ? Math.min(100, Math.round((Number(g.current) / Number(g.target)) * 100)) : 0

export function YearHero() {
  const { data } = useStore()
  const today = useToday()
  const passed = DAYS.filter((d) => d <= today).length
  const lived = Math.round((passed / 365) * 100)
  const moves = Object.values(data.moves).flat().filter((m) => m.done).length + data.next.done
  const closest = data.goals.filter((g) => pct(g) < 100).sort((a, b) => pct(b) - pct(a))[0]
  const stats = [['Streak', `${streakOf(data.habitLog, today)} days`], ['Moves done', moves], ['Days shown up', Object.values(data.tracked).filter(Boolean).length], ['Bingo wins', Object.values(data.bingo.done).filter(Boolean).length]]
  return (
    <section className="rounded-3xl bg-accent p-5">
      <p className="eyebrow">{YEAR} at a glance</p>
      <div className="flex items-center gap-3">
        <h2 className="headline flex-1">{data.cover.title || 'My year'}</h2>
        <div className="grid size-24 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(currentColor ${lived}%, color-mix(in srgb, currentColor 22%, transparent) 0)` }}>
          <div className="grid size-20 place-items-center rounded-full bg-accent text-center"><b className="font-display text-xl">{lived}%<small className="block text-[10px] font-normal">lived</small></b></div>
        </div>
      </div>
      <p className="text-sm">{passed ? `Day ${passed} of 365` : 'Starts soon'}{data.cover.word && ` · ${data.cover.word}`}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {stats.map(([label, value]) => <div key={label} className="rounded-2xl border border-current/30 p-3"><small>{label}</small><p className="font-display text-2xl">{value}</p></div>)}
      </div>
      <p className="mt-3 text-sm">Closest to the finish: <b>{closest ? `${closest.name} (${pct(closest)}%)` : 'add a big goal below'}</b></p>
    </section>
  )
}

export function Goals() {
  const { data, set } = useStore()
  const list = data.goals
  const update = (id, patch) => set('goals', list.map((g) => g.id === id ? { ...g, ...patch } : g))
  return (
    <Card title="Big goals">
      {list.map((g) => (
        <div key={g.id} className="mb-3 border-b border-line pb-3">
          <div className="flex items-center gap-2"><b className="flex-1">{g.name}</b><span>{pct(g)}%</span>
            <button className="pill" aria-label={`Delete ${g.name}`} onClick={() => window.confirm(`Delete “${g.name}”?`) && set('goals', list.filter((x) => x.id !== g.id))}>✕</button>
          </div>
          <progress className="w-full accent-(--gold)" max="100" value={pct(g)} aria-label={g.name} />
          <div className="flex gap-2">
            {[['current', 'Now'], ['target', 'Target']].map(([k, label]) => <label key={k} className="min-w-0 flex-1 text-xs">{label}<input type="number" min="0" className="field w-full" value={g[k]} onChange={(e) => update(g.id, { [k]: e.target.value })} /></label>)}
          </div>
        </div>
      ))}
      <AddRow placeholder="New big goal" onAdd={(name) => set('goals', [...list, { id: newId(), name, current: '', target: '' }])} />
    </Card>
  )
}

export function DayMap() {
  const { data, set } = useStore()
  const today = useToday()
  const [day, setDay] = useState(null)
  const step = (n) => setDay(DAYS[Math.min(364, Math.max(0, DAYS.indexOf(day) + n))])
  return (
    <Card title="All 365 days">
      <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(14px, 1fr))' }}>
        {DAYS.map((d) => (
          <button key={d} aria-label={d} onClick={() => setDay(d)} className={`day-dot aspect-square rounded-full border border-line ${data.tracked[d] ? 'bg-accent' : data.notes[d] || data.pixels[d] ? 'day-started' : ''} ${d === day || d === today ? 'ring-2 ring-ink' : ''}`} />
        ))}
      </div>
      <p className="mt-2 text-xs">Filled: showed up · Tinted: has a note or mood · Tap a dot to open it.</p>
      {day && (
        <div className="mt-3 rounded-2xl border border-line p-3">
          <div className="flex items-center gap-2">
            <button className="pill" aria-label="Previous day" onClick={() => step(-1)}>‹</button>
            <b className="flex-1 text-center">{day}</b>
            <button className="pill" aria-label="Next day" onClick={() => step(1)}>›</button>
            <button className="pill" aria-label="Close day" onClick={() => setDay(null)}>✕</button>
          </div>
          <label className="mt-2 flex min-h-10 items-center gap-3"><input type="checkbox" className="check" disabled={day > today} checked={Boolean(data.tracked[day])} onChange={(e) => set('tracked', { [day]: e.target.checked })} />I showed up</label>
          <p className="text-sm">Mood: {MOODS[data.pixels[day] - 1]?.[0] ?? 'not set'} · Habits: {Object.values(data.habitLog[day] ?? {}).filter(Boolean).length} · Water: {data.water[day] ?? 0}</p>
          <textarea className="field mt-2 w-full py-2" rows="3" aria-label={`Note for ${day}`} placeholder="Plans or memories" value={data.notes[day] ?? ''} onChange={(e) => set('notes', { [day]: e.target.value })} />
        </div>
      )}
    </Card>
  )
}

export function Moves() {
  const { data, set } = useStore()
  const today = useToday()
  const [all, setAll] = useState(false)
  const list = data.moves[today] ?? []
  const light = data.lightDays[today]
  const shown = light && !all ? list.slice(0, 3) : list
  const save = (next) => set('moves', { [today]: next })
  return (
    <Card title="Today’s moves">
      <label className="text-sm">Morning check-in: how does today look?
        <textarea className="field mt-1 w-full py-2" rows="2" value={data.mornings[today] ?? ''} onChange={(e) => set('mornings', { [today]: e.target.value })} />
      </label>
      <button className={`pill my-2 ${light ? '!bg-accent' : ''}`} aria-pressed={Boolean(light)} onClick={() => set('lightDays', { [today]: !light })}>Light day (top 3)</button>
      {shown.map((m) => (
        <div key={m.id} className="flex min-h-11 items-center gap-3">
          <input type="checkbox" className="check" aria-label={m.text} checked={m.done} onChange={() => save(list.map((x) => x.id === m.id ? { ...x, done: !x.done } : x))} />
          <span className={`flex-1 ${m.done ? 'line-through opacity-60' : ''}`}>{m.text}</span>
          <button className="pill" aria-label={`Delete ${m.text}`} onClick={() => save(list.filter((x) => x.id !== m.id))}>✕</button>
        </div>
      ))}
      {shown.length < list.length && <button className="pill" onClick={() => setAll(true)}>Show {list.length - shown.length} more</button>}
      <AddRow placeholder="Add a move" onAdd={(text) => save([...list, { id: newId(), text, done: false }])} />
    </Card>
  )
}

export function Evening() {
  const { data, set } = useStore()
  const today = useToday()
  const [y, m, d] = today.split('-').map(Number)
  const tomorrow = dayKey(new Date(y, m - 1, d + 1))
  const mood = data.pixels[today]
  return (
    <Card title="Evening check-out">
      <p className="mb-2">How did today go?</p>
      <div className="flex flex-wrap gap-2">
        {MOODS.map(([name], i) => <button key={name} aria-pressed={mood === i + 1} className={`pill ${mood === i + 1 ? '!bg-accent' : ''}`} onClick={() => set('pixels', { [today]: i + 1 })}>{name}</button>)}
      </div>
      {mood <= 2 && (data.lightDays[tomorrow]
        ? <p className="mt-3">Tomorrow is set as a light day. Rest well.</p>
        : <button className="pill mt-3" onClick={() => set('lightDays', { [tomorrow]: true })}>That was a heavy one. Make tomorrow lighter</button>)}
    </Card>
  )
}

export function Sunday() {
  const { data, set } = useStore()
  const week = weekOf(useToday())[0]
  const saved = data.checkins[week]
  const win = data.wins[week] ?? saved?.win ?? ''
  return (
    <Card title="Sunday check-in">
      <p className="text-sm">Week of {week}. These sliders move your Flower of Life.</p>
      {Object.entries(data.areas).map(([name, score]) => (
        <label key={name} className="flex min-h-10 items-center gap-3"><span className="w-28">{name}</span>
          <input type="range" min="0" max="10" className="min-w-0 flex-1 accent-(--gold)" value={score} onChange={(e) => set('areas', { [name]: Number(e.target.value) })} /><span className="w-6 text-right">{score}</span>
        </label>
      ))}
      <label className="mt-2 block text-sm">Win of the week<input className="field w-full" value={win} onChange={(e) => set('wins', { [week]: e.target.value })} /></label>
      <button className="pill !bg-accent mt-3" onClick={() => set('checkins', { [week]: { areas: data.areas, win } })}>{saved ? 'Update this week' : 'Save check-in'}</button>
      {Object.entries(data.checkins).sort().reverse().map(([w, c]) => (
        <p key={w} className="mt-2 border-t border-line pt-2 text-sm"><b>{w}</b> · average {(Object.values(c.areas).reduce((a, b) => a + b, 0) / Object.values(c.areas).length).toFixed(1)}{c.win && ` · ${c.win}`}</p>
      ))}
    </Card>
  )
}
