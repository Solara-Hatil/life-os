import { CustomLook } from './Custom.jsx'
import Card from '../../components/Card.jsx'
import Pond from './Pond.jsx'
import { useStore } from '../../state/store.jsx'

export const THEMES = [['bordeaux', 'Bordeaux', '#4A1120'], ['pink', 'Powder Pink', '#E9A9B8'], ['ice', 'Ice Blue', '#A5BAD3']]

export function ThemeStrip() {
  const { data, set } = useStore()
  return (
    <div className="no-bar flex gap-1 overflow-x-auto rounded-full border border-line bg-card p-1" role="group" aria-label="Theme">
      {THEMES.map(([id, name, dot]) => (
        <button key={id} aria-pressed={data.look.theme === id} onClick={() => set('look', { theme: id, colors: {} })}
          className={`flex min-h-10 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 text-sm ${data.look.theme === id ? 'bg-accent' : ''}`}>
          <i className="size-3 rounded-full border border-white/70" style={{ background: dot }} />{name}
        </button>
      ))}
    </div>
  )
}

export function PondShowcase() {
  const { data, set } = useStore()
  const { paused } = data.look
  return (
    <section className="stripes print:hidden">
      <p className="eyebrow">The koi pond</p>
      <h2 className="headline">A quiet corner for your breaks.</h2>
      <p className="subtitle">Tap the water and the koi swim over to eat.</p>
      <div className="water">
        <Pond contained paused={paused} />
        <div className="absolute bottom-3 right-3 flex gap-2">
          <button className="pill" onClick={() => set('look', { paused: !paused })}>{paused ? 'Resume' : 'Pause'}</button>
          <button className="pill !bg-accent disabled:opacity-60" disabled={paused} onClick={() => dispatchEvent(new Event('feed-showcase'))}>Feed koi</button>
        </div>
      </div>
    </section>
  )
}

export default function Look() {
  const { data, set } = useStore()
  return (
    <Card title="Look">
      <label className="flex min-h-10 items-center gap-3">
        <input type="checkbox" className="check" checked={data.look.pond} onChange={(e) => set('look', { pond: e.target.checked })} />Koi pond behind every page
      </label>
      {data.look.pond && <button className="pill disabled:opacity-40" disabled={data.look.paused} onClick={() => dispatchEvent(new Event('feed-koi'))}>Feed background koi</button>}
      <CustomLook />
    </Card>
  )
}
