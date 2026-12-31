import { useEffect, useState } from 'react'
import { Background } from '../features/look/Custom.jsx'
import { useStore } from '../state/store.jsx'

const periodFor = (h) => (h >= 5 && h < 12 ? 'Morning' : h >= 12 && h < 17 ? 'Day' : 'Evening')

export default function Header({ name }) {
  const [now, setNow] = useState(new Date())
  const { data, set } = useStore()
  const { auto, mood } = data.header

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15000)
    return () => clearInterval(id)
  }, [])

  const period = auto ? periodFor(now.getHours()) : data.header.period

  useEffect(() => { document.documentElement.dataset.period = period }, [period])

  return (
    <header className="pb-4">
      <Background period={period} mood={mood} />
      <h1 className="font-display text-3xl">Good {period.toLowerCase()}, {name}</h1>
      <div className="controls mt-3 flex flex-wrap items-center gap-2">
        <select className="pill" aria-label="Time of day" value={period}
          onChange={(e) => set('header', { period: e.target.value, auto: false })}>
          {['Morning', 'Day', 'Evening'].map((o) => <option key={o}>{o}</option>)}
        </select>
        <select className="pill" aria-label="Ambience" value={mood} onChange={(e) => set('header', { mood: e.target.value })}>
          {['Rain', 'Candlelight', 'Café', 'Quiet'].map((o) => <option key={o}>{o}</option>)}
        </select>
        <button className={`pill ${auto ? '!bg-accent' : ''}`} aria-pressed={auto}
          onClick={() => set('header', { period, auto: !auto })}>
          Auto {auto ? 'on' : 'off'}
        </button>
        <span className="pill flex items-center gap-2">
          <i className="size-2 rounded-full bg-emerald-400" />
          Live {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
        <button className="pill !bg-accent" onClick={() => window.print()}>Export A4 PDF</button>
      </div>
    </header>
  )
}
