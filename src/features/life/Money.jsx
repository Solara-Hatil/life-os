import { useState } from 'react'
import Card from '../../components/Card.jsx'
import AddRow from '../../components/AddRow.jsx'
import { useStore } from '../../state/store.jsx'
import { useToday } from '../../state/dates.js'

const fmt = (n) => (Math.round(n * 100) / 100).toLocaleString('en')

export function Jars() {
  const { data, set } = useStore()
  const list = data.jars
  const { currency } = data.money
  const update = (id, patch) => set('jars', list.map((j) => j.id === id ? { ...j, ...patch } : j))
  return (
    <Card title="Savings Jars">
      {list.map((j) => (
        <div key={j.id} className="mb-4 border-b border-line pb-3">
          <div className="flex items-center gap-2">
            <b className="flex-1">{j.name}</b>
            <button className="pill" aria-label={`Delete ${j.name}`} onClick={() => window.confirm(`Delete “${j.name}”?`) && set('jars', list.filter((x) => x.id !== j.id))}>✕</button>
          </div>
          <div className="my-2 flex gap-2">
            {[['saved', 'Saved'], ['target', 'Target']].map(([key, label]) => (
              <label key={key} className="min-w-0 flex-1 text-sm">{label} ({currency})
                <input type="number" min="0" className="field w-full" value={j[key]} onChange={(e) => update(j.id, { [key]: e.target.value })} />
              </label>
            ))}
          </div>
          <progress className="w-full accent-(--gold)" aria-label={`${j.name} progress`} max={Number(j.target) || 1} value={Number(j.saved) || 0} />
        </div>
      ))}
      <AddRow placeholder="New jar" onAdd={(name) => set('jars', [...list, { id: String(Date.now()), name, saved: '', target: '' }])} />
    </Card>
  )
}

export function MoneyMonth() {
  const { data, set } = useStore()
  const thisMonth = useToday().slice(0, 7)
  const [picked, setPicked] = useState('')
  const [type, setType] = useState('expense')
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const month = picked || thisMonth
  const { currency, target } = data.money
  const rows = data.entries.filter((e) => e.month === month)
  const total = (t) => rows.filter((e) => e.type === t).reduce((sum, e) => sum + e.amount, 0)
  const left = total('income') - total('expense') - total('debt')
  return (
    <Card title="Money Month">
      <div className="flex flex-wrap gap-2">
        <input type="month" className="field" aria-label="Month" value={month} onChange={(e) => setPicked(e.target.value)} />
        <select className="pill" aria-label="Currency" value={currency} onChange={(e) => set('money', { currency: e.target.value })}>
          {['EGP', 'SDG', 'USD', 'SAR', 'AED', 'EUR'].map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <p className="mt-1 text-xs">Changing the currency only changes the label. Amounts aren’t converted.</p>
      <p className="my-3">Income {fmt(total('income'))} · Spent {fmt(total('expense'))} · Debt {fmt(total('debt'))} · <b>Left {fmt(left)} {currency}</b></p>
      <label className="flex items-center gap-2 text-sm">Monthly savings target
        <input type="number" min="0" className="field" value={target} onChange={(e) => set('money', { target: e.target.value })} />
      </label>
      {Number(target) > 0 && <p className="text-sm mt-1">{left >= Number(target) ? 'This month covers your target.' : `${fmt(Number(target) - left)} ${currency} short of your target.`}</p>}
      {rows.map((e) => (
        <div key={e.id} className="mt-2 flex items-center gap-2">
          <span className="flex-1">{e.name} <small className="opacity-70">{e.type}</small></span>
          <span>{fmt(e.amount)}</span>
          <button className="pill" aria-label={`Delete ${e.name}`} onClick={() => set('entries', data.entries.filter((x) => x.id !== e.id))}>✕</button>
        </div>
      ))}
      <form className="mt-3 flex flex-wrap gap-2" onSubmit={(ev) => {
        ev.preventDefault()
        if (!name.trim() || !(Number(amount) > 0)) return
        set('entries', [...data.entries, { id: String(Date.now()), month, type, name: name.trim(), amount: Number(amount) }])
        setName(''); setAmount('')
      }}>
        <select className="pill" aria-label="Type" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="income">Income</option><option value="expense">Expense</option><option value="debt">Debt payment</option>
        </select>
        <input className="field" aria-label="Description" placeholder="Description" value={name} onChange={(e) => setName(e.target.value)} />
        <input type="number" min="0" step="any" className="field" aria-label="Amount" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <button className="pill">Add</button>
      </form>
    </Card>
  )
}
