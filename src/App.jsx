import { useEffect } from 'react'
import Header from './components/Header.jsx'
import BottomNav from './components/BottomNav.jsx'
import Card from './components/Card.jsx'
import { PrintSheet } from './features/planner/Planner.jsx'
import Backup from './features/backup/Backup.jsx'
import Look from './features/look/Look.jsx'
import Pond from './features/look/Pond.jsx'
import { Modules, Toggles } from './features/dashboard/Dashboard.jsx'
import { useStore } from './state/store.jsx'
import { FOLDERS } from './folders.js'

export default function App() {
  const { data, set, saveFailed } = useStore()
  const { theme, pond, paused, colors } = data.look
  const folder = FOLDERS.find((f) => f[0] === data.tab)
  const tab = folder ? data.tab : 'Hub'
  const open = (t) => { set('tab', t); scrollTo(0, 0) }

  useEffect(() => {
    Object.assign(document.documentElement.dataset, { theme, pond: pond ? 'on' : 'off' })
  }, [theme, pond])

  useEffect(() => {
    for (const k of ['page', 'card', 'accent', 'text']) {
      if (colors[k]) document.documentElement.style.setProperty(`--${k}`, colors[k])
      else document.documentElement.style.removeProperty(`--${k}`)
    }
  }, [colors])

  return (
    <>
      <PrintSheet />
      {pond && <Pond paused={paused} />}
      <main className="mx-auto max-w-3xl space-y-4 px-4 pt-[calc(env(safe-area-inset-top)+1.5rem)] pb-28">
        <Header name="Sunshine🍁" />
        {saveFailed && <p role="alert">Your changes aren’t being saved. Check that browser storage is allowed and not full.</p>}
        {tab === 'Hub' ? (
          <>
            <div className="grid grid-cols-2 gap-x-3 gap-y-5 pt-2 sm:grid-cols-3">
              {FOLDERS.map(([name, Icon]) => (
                <button key={name} className="folder" onClick={() => open(name)}><Icon size={26} />{name}</button>
              ))}
            </div>
            <Look />
            <Toggles />
          </>
        ) : (
          <>
            <button className="pill print:hidden" onClick={() => open('Hub')}>← Hub</button>
            <h2 className="font-display text-2xl">{tab}</h2>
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
