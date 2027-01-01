import { useState } from 'react'
import { useStore } from '../../state/store.jsx'
import { MODULES } from '../dashboard/Dashboard.jsx'

export default function FeatureIndex() {
  const { data } = useStore()
  const [open, setOpen] = useState(null)
  return (
    <section className="print:hidden">
      <p className="eyebrow">Every feature</p>
      <h2 className="headline">Everything inside, <span className="marked">one by one.</span></h2>
      <p className="subtitle mb-3">Open a card to try it. Changes are saved to your real data.</p>
      {MODULES.filter(([id]) => !data.hidden[id]).map(([id, name, Module, folder]) => (
        <div key={id} className="mb-2 rounded-2xl border border-line bg-card">
          <button aria-expanded={open === id} onClick={() => setOpen(open === id ? null : id)} className="flex min-h-14 w-full items-center gap-2 px-3 text-left">
            <span className="shrink-0 rounded-full border border-line px-2 py-1 text-[10px] uppercase tracking-wider">{[].concat(folder)[0]}</span>
            <b className="min-w-0 flex-1">{name}</b><span className="text-xl" aria-hidden="true">{open === id ? '−' : '+'}</span>
          </button>
          {open === id && <div className="space-y-3 p-2"><Module /></div>}
        </div>
      ))}
    </section>
  )
}
