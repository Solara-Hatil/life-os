import { useRef, useState } from 'react'
import Card from '../../components/Card.jsx'
import { useStore } from '../../state/store.jsx'
import { useToday } from '../../state/dates.js'

const newId = () => String(Date.now())
const without = (list, id) => list.filter((x) => x.id !== id)
const Bar = ({ value, max }) => <progress className="w-full accent-(--gold)" value={value} max={max || 1} />

// Shows a tile; the module opens in a bottom sheet
export const asDrawer = (Inner, title, hint) => function Drawer() {
  const ref = useRef(null)
  const [open, setOpen] = useState(false)
  return (
    <>
      <button className="w-full rounded-3xl border border-line bg-card p-5 text-left" onClick={() => { setOpen(true); ref.current.showModal() }}>
        <b className="font-display text-xl">{title}</b><span className="block text-sm opacity-70">{hint}</span>
      </button>
      <dialog ref={ref} className="sheet" aria-label={title} onClose={() => setOpen(false)}>
        <button className="pill mb-2 ml-auto block" onClick={() => ref.current.close()}>Close ✕</button>
        {open && <Inner />}
      </dialog>
    </>
  )
}

export function Learning() {
  const { data, set } = useStore()
  const [name, setName] = useState('')
  const [parts, setParts] = useState('10')
  const list = data.courses
  const update = (id, patch) => set('courses', list.map((x) => x.id === id ? { ...x, ...patch } : x))
  return (
    <Card title="My learning">
      {list.map((c) => {
        const total = c.parts ?? 1, done = c.progress ?? (c.done ? total : 0)
        const move = (n) => { const next = Math.min(total, Math.max(0, done + n)); update(c.id, { progress: next, done: next === total }) }
        return (
          <div key={c.id} className="mb-3">
            <div className="flex items-center gap-2"><span className="flex-1">{c.name}<small className="block opacity-70">{done} of {total}</small></span>
              <button className="pill" aria-label={`One less: ${c.name}`} onClick={() => move(-1)}>−</button>
              <button className="pill !bg-accent" aria-label={`One more: ${c.name}`} onClick={() => move(1)}>+</button>
              <button className="pill" aria-label={`Delete ${c.name}`} onClick={() => window.confirm(`Delete “${c.name}”?`) && set('courses', without(list, c.id))}>✕</button>
            </div>
            <Bar value={done} max={total} />
          </div>
        )
      })}
      <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return; set('courses', [...list, { id: newId(), name: name.trim(), parts: Math.max(1, Number(parts) || 1), progress: 0, done: false }]); setName('') }}>
        <input className="field" aria-label="What are you learning" placeholder="Course or skill" value={name} onChange={(e) => setName(e.target.value)} />
        <input type="number" min="1" className="field !w-20 !flex-none" aria-label="How many parts" value={parts} onChange={(e) => setParts(e.target.value)} />
        <button className="pill">Add</button>
      </form>
      <label className="mt-4 flex items-center gap-2">CE hours (of 30)
        <input type="number" min="0" max="30" className="field" value={data.ceHours} onChange={(e) => set('ceHours', Math.min(30, Math.max(0, Number(e.target.value))))} />
      </label>
    </Card>
  )
}

function Book({ book, update, remove }) {
  const [page, setPage] = useState('')
  const pages = book.pages ?? 300, at = book.page ?? 0
  const go = (n) => { const next = Math.min(pages, Math.max(0, n)); update({ page: next, status: next >= pages ? 'Finished' : 'Reading' }) }
  return (
    <div className="mb-3 rounded-2xl border border-line p-3">
      <div className="flex items-center gap-2"><span className="flex-1"><b>{book.title}</b><small className="block opacity-70">{book.author}</small></span>
        <button className="pill" aria-label={`Delete ${book.title}`} onClick={remove}>✕</button></div>
      <Bar value={at} max={pages} />
      <p className="text-sm">{at} of {pages} pages</p>
      <div className="flex flex-wrap gap-2">
        <button className="pill !bg-accent" onClick={() => go(at + 10)}>+10 pages</button>
        <input type="number" min="0" className="field !w-24 !flex-none" aria-label="Page number" placeholder="Page" value={page} onChange={(e) => setPage(e.target.value)} />
        <button className="pill" disabled={page === ''} onClick={() => { go(Number(page)); setPage('') }}>Set</button>
      </div>
    </div>
  )
}

export function Shelf() {
  const { data, set } = useStore()
  const [form, setForm] = useState({ title: '', author: '', pages: '300' })
  const list = data.books
  const finished = list.filter((b) => b.status === 'Finished')
  const field = (key, label, type = 'text') => <input type={type} className="field" aria-label={label} placeholder={label} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
  return (
    <Card title="My reading shelf">
      {list.filter((b) => b.status !== 'Finished').map((b) => <Book key={b.id} book={b}
        update={(patch) => set('books', list.map((x) => x.id === b.id ? { ...x, ...patch } : x))}
        remove={() => window.confirm(`Delete “${b.title}”?`) && set('books', without(list, b.id))} />)}
      <p className="text-sm">{finished.length} finished</p>
      <div className="no-bar mb-3 flex min-h-36 items-end gap-1 overflow-x-auto border-b-4 border-line">
        {finished.map((b, i) => (
          <button key={b.id} className="spine" style={{ height: 100 + (i % 3) * 14 }} title={b.title}
            onClick={() => window.confirm(`Move “${b.title}” back to reading?`) && set('books', list.map((x) => x.id === b.id ? { ...x, status: 'Reading', page: 0 } : x))}>{b.title}</button>
        ))}
      </div>
      <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (!form.title.trim()) return; set('books', [...list, { id: newId(), title: form.title.trim(), author: form.author, pages: Math.max(1, Number(form.pages) || 300), page: 0, status: 'Reading' }]); setForm({ title: '', author: '', pages: '300' }) }}>
        {field('title', 'Book title')}{field('author', 'Author')}{field('pages', 'Pages', 'number')}
        <button className="pill">Add book</button>
      </form>
    </Card>
  )
}

const TAGS = ['Win', 'Proud', 'Thankful', 'Fun', 'Calm']

export function Jar() {
  const { data, set } = useStore()
  const today = useToday()
  const [text, setText] = useState('')
  const [tag, setTag] = useState('Win')
  const [picked, setPicked] = useState(null)
  const [all, setAll] = useState(false)
  const list = data.moments
  const shown = list.find((m) => m.id === picked)
  const newest = [...list].reverse()
  return (
    <Card title="Moments and wins jar">
      <svg viewBox="0 0 80 100" className="mx-auto w-24" aria-hidden="true">
        <rect x="22" y="2" width="36" height="10" rx="3" fill="var(--accent)" />
        <path d="M22 14h36q14 6 14 22v50q0 12-12 12H20Q8 98 8 86V36q0-16 14-22z" fill="none" stroke="var(--gold)" strokeWidth="2" />
        {list.slice(0, 30).map((m, i) => <rect key={m.id} x={14 + (i % 5) * 11} y={88 - Math.floor(i / 5) * 9} width="9" height="6" rx="1" fill="var(--gold)" opacity={0.5 + (i % 3) * 0.25} />)}
      </svg>
      <p className="text-center text-sm">{list.length} inside</p>
      <textarea className="field w-full py-2" rows="2" aria-label="What was good today" placeholder="What was good today?" value={text} onChange={(e) => setText(e.target.value)} />
      <div className="my-2 flex flex-wrap gap-2">{TAGS.map((t) => <button key={t} aria-pressed={tag === t} className={`pill ${tag === t ? '!bg-accent' : ''}`} onClick={() => setTag(t)}>{t}</button>)}</div>
      <div className="flex flex-wrap gap-2">
        <button className="pill !bg-accent disabled:opacity-40" disabled={!text.trim()} onClick={() => { set('moments', [...list, { id: newId(), text: text.trim(), tag, date: today }]); setText('') }}>Drop it in the jar</button>
        <button className="pill disabled:opacity-40" disabled={!list.length} onClick={() => setPicked(list[Math.floor(Math.random() * list.length)].id)}>Pull one out</button>
      </div>
      {shown && <blockquote className="mt-3 rounded-2xl border border-line p-3">{shown.text}<small className="block opacity-70">{shown.date} · {shown.tag ?? 'Moment'}</small></blockquote>}
      {(all ? newest : newest.slice(0, 4)).map((m) => (
        <div key={m.id} className="mt-2 flex items-center gap-2 border-t border-line pt-2 text-sm"><span className="flex-1"><small>{m.date} · {m.tag ?? 'Moment'}</small><br />{m.text}</span>
          <button className="pill" aria-label="Delete moment" onClick={() => window.confirm('Delete this moment?') && set('moments', without(list, m.id))}>✕</button></div>
      ))}
      {newest.length > 4 && <button className="pill mt-2" onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show all ${newest.length}`}</button>}
    </Card>
  )
}
