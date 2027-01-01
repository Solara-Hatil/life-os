import { useEffect, useRef, useState } from 'react'
import Card from '../../components/Card.jsx'
import { useStore } from '../../state/store.jsx'
import { putMedia, prepareImage } from '../../state/media.js'
import { Photo } from '../vision/Collage.jsx'

const TAGS = ['10K', '€100K', 'Launch', 'Dreams']

// Pinterest's board-widget feed. Unofficial: it can change, and returns recent pins only.
function boardPins(url) {
  const m = url.trim().match(/pinterest\.[a-z.]+\/([^/?#]+)\/([^/?#]+)/i)
  if (!m) return Promise.reject(new Error('Paste the full board address, like pinterest.com/name/board. Short pin.it links don’t work.'))
  return new Promise((resolve, reject) => {
    const name = `pins${Date.now()}`, script = document.createElement('script')
    const done = (fn, value) => { clearTimeout(timer); delete window[name]; script.remove(); fn(value) }
    const fail = () => done(reject, new Error('Couldn’t read that board. Make sure it’s public, or upload the photos instead.'))
    const timer = setTimeout(fail, 12000)
    window[name] = (r) => {
      const urls = (r?.data?.pins ?? []).map((p) => Object.values(p.images ?? {})[0]?.url).filter((u) => u?.startsWith('https://i.pinimg.com/'))
      urls.length ? done(resolve, urls.slice(0, 24)) : fail()
    }
    script.onerror = fail
    script.src = `https://widgets.pinterest.com/v3/pidgets/boards/${encodeURIComponent(decodeURIComponent(m[1]))}/${encodeURIComponent(decodeURIComponent(m[2]))}/pins/?callback=${name}`
    document.head.append(script)
  })
}

async function download(url) {
  for (const u of [url.replace(/\/\d+x\//, '/564x/'), url]) {
    try {
      const res = await fetch(u)
      if (res.ok) return await prepareImage(await res.blob())
    } catch { /* try the next size */ }
  }
  return null
}

function Player({ frames, onClose }) {
  const ref = useRef(null)
  const [i, setI] = useState(0)
  useEffect(() => { ref.current.showModal() }, [])
  useEffect(() => { const id = setInterval(() => setI((n) => (n + 1) % frames.length), 3000); return () => clearInterval(id) }, [frames.length])
  const f = frames[i % frames.length]
  return (
    <dialog ref={ref} onClose={onClose} className="player">
      <div key={f.id} className="fade h-[70vh]"><Photo id={f.id} /></div>
      <p className="my-2 text-center font-display text-xl">{f.caption || f.tag || 'Dreams'}</p>
      <button className="pill mx-auto block" onClick={() => ref.current.close()}>Close</button>
    </dialog>
  )
}

export default function Movie() {
  const { data, set } = useStore()
  const [filter, setFilter] = useState('All')
  const [playing, setPlaying] = useState(false)
  const [editing, setEditing] = useState(null)
  const [url, setUrl] = useState('')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const list = data.collage
  const frames = list.filter((x) => filter === 'All' || (x.tag ?? 'Dreams') === filter)
  const chosen = list.find((x) => x.id === editing)
  const update = (id, patch) => set('collage', list.map((x) => x.id === id ? { ...x, ...patch } : x))

  async function addImages(sources, load) {
    setBusy(true)
    const added = []
    for (const [n, source] of sources.entries()) {
      setStatus(`Adding ${n + 1} of ${sources.length}…`)
      try {
        const image = await load(source)
        if (!image) continue
        const id = `img${Date.now()}${n}`
        await putMedia(id, image)
        added.push({ id, size: 1 })
      } catch { /* skip files that can't be read */ }
    }
    if (added.length) set('collage', [...list, ...added])
    setStatus(`Added ${added.length} of ${sources.length} photos.${added.length < sources.length ? ' Upload any missing ones by hand.' : ''}`)
    setBusy(false)
  }
  async function importBoard() {
    setBusy(true); setStatus('Reading your board…')
    try { await addImages(await boardPins(url), download) } catch (e) { setStatus(e.message); setBusy(false) }
  }

  return (
    <Card title="The movie of you">
      <p className="text-sm">{list.filter((x) => x.done).length} of {list.length} scenes developed into colour</p>
      <div className="no-bar my-2 flex gap-1 overflow-x-auto">
        {['All', ...TAGS].map((t) => <button key={t} aria-pressed={filter === t} className={`pill shrink-0 ${filter === t ? '!bg-accent' : ''}`} onClick={() => setFilter(t)}>{t === 'All' ? 'The whole movie' : t}</button>)}
      </div>
      <div className="film no-bar">
        {frames.map((f) => (
          <button key={f.id} className="frame" onClick={() => setEditing(f.id)}>
            <span className={`block h-36 ${f.done ? '' : 'grayscale'}`}><Photo id={f.id} /></span>
            <small className="block truncate">{f.caption || f.tag || 'Dreams'}</small>
          </button>
        ))}
        {!frames.length && <p className="p-6 text-sm">No scenes here yet. Add a photo, then tap it to choose its reel.</p>}
      </div>
      {chosen && (
        <div className="mt-2 rounded-2xl border border-line p-3">
          <input className="field w-full" aria-label="Scene caption" placeholder="Caption" value={chosen.caption ?? ''} onChange={(e) => update(chosen.id, { caption: e.target.value })} />
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <select className="pill" aria-label="Reel" value={chosen.tag ?? 'Dreams'} onChange={(e) => update(chosen.id, { tag: e.target.value })}>{TAGS.map((t) => <option key={t}>{t}</option>)}</select>
            <label className="flex items-center gap-2"><input type="checkbox" className="check" checked={Boolean(chosen.done)} onChange={(e) => update(chosen.id, { done: e.target.checked })} />Milestone reached</label>
            <button className="pill" onClick={() => setEditing(null)}>Done</button>
          </div>
        </div>
      )}
      <button className="pill !bg-accent mt-3 disabled:opacity-40" disabled={!frames.length} onClick={() => setPlaying(true)}>▶ Play my movie</button>
      {playing && <Player frames={frames} onClose={() => setPlaying(false)} />}
      <div className="mt-4 flex flex-wrap gap-2">
        <input className="field" aria-label="Pinterest board link" placeholder="Public Pinterest board link" value={url} onChange={(e) => setUrl(e.target.value)} />
        <button className="pill disabled:opacity-40" disabled={busy || !url.trim()} onClick={importBoard}>Import up to 24</button>
        <label className="pill flex cursor-pointer items-center">Upload by hand
          <input type="file" accept="image/*" multiple disabled={busy} className="sr-only" onChange={(e) => { addImages([...e.target.files].slice(0, 24), prepareImage); e.target.value = '' }} />
        </label>
      </div>
      <p role="status" className="mt-2 text-sm">{status}</p>
    </Card>
  )
}
