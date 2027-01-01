import { useState } from 'react'
import { useStore } from '../../state/store.jsx'
import { useToday } from '../../state/dates.js'
import { Photo } from '../vision/Collage.jsx'

const COPY = {
  Journey: ['where the year begins', 'Your vision photos, your days and your life areas in one place.'],
  Dreams: ['the things you are reaching for', 'Vision rows, bingo squares and trips you are planning.'],
  Habits: ['small and repeated', 'Today’s habits, ticked one at a time.'],
  'Check-in': ['pause and look around', 'A short guided setup for your year.'],
  Coach: ['still to come', 'This space isn’t built yet.'],
}

function Screen({ tab }) {
  const { data } = useStore()
  const today = useToday()
  const rows = {
    Journey: [['Days you showed up', Object.values(data.tracked).filter(Boolean).length], ['Word of the year', data.cover.word || 'Not chosen yet']],
    Dreams: [['Vision rows', data.visions.length], ['Bingo squares written', Object.values(data.bingo.texts).filter(Boolean).length], ['Trips', data.trips.length]],
    Habits: data.habits.slice(0, 4).map((h) => [h.name, data.habitLog[today]?.[h.id] ? '✓' : '○']),
    'Check-in': [['Steps finished', `${Math.min(data.setup.step, 5)} of 5`]],
    Coach: [['Coming later', '']],
  }[tab]
  return (
    <div className="p-2">
      <p className="mb-2 text-[9px] uppercase tracking-widest opacity-70">{tab} · {today}</p>
      {(tab === 'Journey' || tab === 'Dreams') && (
        <div className="mb-2 grid grid-cols-3 gap-1">
          {[0, 1, 2].map((i) => (
            <div key={i} className="aspect-[3/4] overflow-hidden rounded-lg bg-white/10">{data.collage[i] ? <Photo key={data.collage[i].id} id={data.collage[i].id} /> : null}</div>
          ))}
        </div>
      )}
      {rows.map(([label, value], i) => (
        <div key={i} className="mb-1 flex justify-between gap-2 rounded-lg bg-white/10 px-2 py-1 text-[10px]"><span className="truncate">{label}</span><b>{value}</b></div>
      ))}
    </div>
  )
}

export default function Showcase({ onOpen }) {
  const [tab, setTab] = useState('Journey')
  return (
    <section className="stripes print:hidden">
      <p className="eyebrow">A closer look</p>
      <h2 className="headline">Your year, <span className="marked">one tab at a time.</span></h2>
      <p className="subtitle">Pick a tab to preview what is in it today.</p>
      <div className="no-bar my-4 flex gap-1 overflow-x-auto rounded-full border border-line bg-card p-1">
        {Object.keys(COPY).map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)} className={`min-h-10 shrink-0 flex-1 whitespace-nowrap rounded-full px-4 text-sm ${tab === t ? 'bg-accent' : ''}`}>{t}</button>
        ))}
      </div>
      <div className="relative pb-6 pr-3">
        <div className="device min-h-52 w-[88%]"><Screen tab={tab} /></div>
        <div className="h-2 w-[92%] rounded-b-xl bg-[#b9b4b4]" />
        <div className="device phone absolute bottom-0 right-0 w-[34%]" aria-hidden="true"><Screen tab={tab} /></div>
      </div>
      <p className="lead">{COPY[tab][0]}</p>
      <h3 className="font-display text-2xl font-bold text-accent-ink">{tab}</h3>
      <p className="subtitle">{COPY[tab][1]}</p>
      <button className="pill !bg-accent mt-3" onClick={() => onOpen(tab)}>Open {tab}</button>
    </section>
  )
}
