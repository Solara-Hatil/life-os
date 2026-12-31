import { useEffect, useState } from 'react'
import Card from '../../components/Card.jsx'
import { useStore } from '../../state/store.jsx'

export default function Focus() {
  const { data, set } = useStore()
  const { minutes, endsAt } = data.focus
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(id)
  }, [])
  // The end time is saved, so the timer survives refreshes and tab changes
  const left = endsAt ? Math.min(minutes * 60, Math.max(0, Math.ceil((endsAt - now) / 1000))) : minutes * 60
  return (
    <Card title="Focus Timer">
      <p className="text-center font-display text-5xl" role="timer">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</p>
      {endsAt > 0 && left === 0 && <p className="text-center" role="status">Session complete.</p>}
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        {[15, 25, 50].map((m) => (
          <button key={m} className={`pill ${m === minutes ? '!bg-accent' : ''}`} onClick={() => set('focus', { minutes: m, endsAt: 0 })}>{m} min</button>
        ))}
        <button className="pill !bg-accent" onClick={() => { setNow(Date.now()); set('focus', { endsAt: Date.now() + minutes * 60000 }) }}>Start</button>
        <button className="pill" onClick={() => set('focus', { endsAt: 0 })}>Reset</button>
      </div>
    </Card>
  )
}
