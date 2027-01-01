import { useEffect } from 'react'
import Header from './components/Header.jsx'
import BottomNav from './components/BottomNav.jsx'
import Card from './components/Card.jsx'
import Backup from './features/backup/Backup.jsx'
import Look, { ThemeStrip, PondShowcase } from './features/look/Look.jsx'
import Pond from './features/look/Pond.jsx'
import Showcase from './features/hub/Showcase.jsx'
import FeatureIndex from './features/phase3/FeatureIndex.jsx'
import Folders from './features/hub/Folders.jsx'
import { PrintSheet } from './features/planner/Planner.jsx'
import { Modules, Toggles } from './features/dashboard/Dashboard.jsx'
import { useStore } from './state/store.jsx'
import { useToday } from './state/dates.js'
import { downloadBackup } from './state/storage.js'
import { FOLDERS } from './folders.js'

// White or dark text, whichever reads better on a custom accent
const textOn = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 150 ? '#24141a' : '#ffffff'
}

export default function App() {
  const { data, set, saveFailed } = useStore()
  const today = useToday()
  const { theme, paused, colors, sleek } = data.look
  const pond = data.look.pond || theme === 'koi'
  const folder = FOLDERS.find((f) => f[0] === data.tab)
  const tab = folder ? data.tab : 'Hub'
  const open = (t) => { set('tab', t); scrollTo(0, 0) }

  useEffect(() => {
    Object.assign(document.documentElement.dataset, { theme, pond: pond ? 'on' : 'off', sleek: sleek ? 'on' : 'off' })
  }, [theme, pond, sleek])

  useEffect(() => {
    const root = document.documentElement.style
    for (const k of ['page', 'card', 'accent', 'text']) {
      if (colors[k]) root.setProperty(`--${k}`, colors[k])
      else root.removeProperty(`--${k}`)
    }
    if (colors.accent) root.setProperty('--on-accent', textOn(colors.accent))
    else root.removeProperty('--on-accent')
  }, [colors])

  return (
    <>
      <PrintSheet />
      {pond && <Pond paused={paused} />}
      <div className="sticky top-0 z-20 border-b border-line bg-page px-4 pb-2 pt-[calc(env(safe-area-inset-top)+0.5rem)]">
        <div className="mx-auto max-w-3xl">
          <div className="mb-2 flex items-center justify-between gap-2">
            <b className="font-display text-lg text-accent-ink">Vision &amp; Growth</b>
            <span className="text-xs opacity-70">{new Date(`${today}T12:00`).toLocaleDateString('en', { day: 'numeric', month: 'short' })}</span>
            <button className="pill !bg-accent" onClick={() => downloadBackup(data).catch(() => alert('Backup failed: couldn’t read your photos.'))}>Back up</button>
          </div>
          <ThemeStrip />
        </div>
      </div>
      <main className="mx-auto max-w-3xl space-y-6 px-4 pt-4 pb-[calc(env(safe-area-inset-bottom)+7rem)]">
        <Header name="Sunshine🍁" />
        {saveFailed && <p role="alert">Your changes aren’t being saved. Check that browser storage is allowed and not full.</p>}
        {tab === 'Hub' ? (
          <>
            <Showcase onOpen={open} />
            <PondShowcase />
            <Folders onOpen={open} />
            <FeatureIndex />
            <Look />
            <Toggles />
          </>
        ) : (
          <>
            <button className="pill print:hidden" onClick={() => open('Hub')}>← Hub</button>
            <h2 className="headline">{tab}</h2>
            {folder[2]
              ? <Card title="Coming soon"><p>This folder fills up in {folder[2]}.</p></Card>
              : <Modules folder={tab} />}
            {tab === 'Planner' && <Backup />}
          </>
        )}
      </main>
      <BottomNav active={tab} onChange={open} />
    </>
  )
}
