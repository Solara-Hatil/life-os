import { CustomLook } from './Custom.jsx'
import Card from '../../components/Card.jsx'
import { useStore } from '../../state/store.jsx'

const THEMES = [['bordeaux', 'Bordeaux'], ['pink', 'Powder Pink'], ['ice', 'Ice Blue']]

export default function Look() {
  const { data, set } = useStore()
  const { theme, pond, paused } = data.look
  return (
    <Card title="Look">
      <div className="flex flex-wrap gap-2">
        {THEMES.map(([id, name]) => (
          <button key={id} aria-pressed={theme === id} className={`pill ${theme === id ? '!bg-accent' : ''}`} onClick={() => set('look', { theme: id })}>{name}</button>
        ))}
      </div>
      <label className="mt-3 flex min-h-10 items-center gap-3">
        <input type="checkbox" className="check" checked={pond} onChange={(e) => set('look', { pond: e.target.checked })} />Koi Pond background
      </label>
      {pond && (
        <div className="flex gap-2">
          <button className="pill disabled:opacity-40" disabled={paused} onClick={() => dispatchEvent(new Event('feed-koi'))}>Feed koi</button>
          <button className="pill" onClick={() => set('look', { paused: !paused })}>{paused ? 'Resume pond' : 'Pause pond'}</button>
        </div>
      )}
      <CustomLook />
    </Card>
  )
}
