import { useState } from 'react'
import Card from '../../components/Card.jsx'
import { useStore } from '../../state/store.jsx'
import { useToday, dayKey } from '../../state/dates.js'

export const MOODS = [['Hard', '#5B5470'], ['Low', '#7D6B8F'], ['Okay', '#A8717D'], ['Good', '#C9917F'], ['Great', '#F0C9A8']]

export default function Pixels() {
  const { data, set } = useStore()
  const today = useToday()
  const [picked, setPicked] = useState(null)
  const day = picked ?? today
  const year = Number(today.slice(0, 4))
  return (
    <Card title={`Year in Pixels ${year}`}>
      <p className="text-sm mb-2">How was {day === today ? 'today' : day}?</p>
      <div className="flex flex-wrap gap-2 mb-3">
        {MOODS.map(([name, c], i) => (
          <button key={name} className="pill flex items-center gap-2" aria-pressed={data.pixels[day] === i + 1}
            style={data.pixels[day] === i + 1 ? { outline: `2px solid ${c}` } : undefined}
            onClick={() => set('pixels', { [day]: i + 1 })}><i className="size-3 rounded-full" style={{ background: c }} />{name}</button>
        ))}
      </div>
      <div className="grid grid-flow-col grid-cols-12 gap-0.5" style={{ gridTemplateRows: 'repeat(32, auto)' }}>
        {Array.from({ length: 12 }, (_, m) => [
          <b key={`h${m}`} className="text-center text-xs">{'JFMAMJJASOND'[m]}</b>,
          ...Array.from({ length: 31 }, (_, i) => {
            const date = new Date(year, m, i + 1)
            if (date.getMonth() !== m) return <span key={`${m}-${i}`} />
            const k = dayKey(date)
            return <button key={k} aria-label={k} disabled={k > today} onClick={() => setPicked(k)}
              className={`h-4 rounded-sm border border-line disabled:opacity-30 ${k === day ? 'ring-2 ring-ink' : ''}`}
              style={{ background: MOODS[data.pixels[k] - 1]?.[1] }} />
          }),
        ])}
      </div>
    </Card>
  )
}
