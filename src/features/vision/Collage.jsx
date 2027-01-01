import { useEffect, useState } from 'react'
import Card from '../../components/Card.jsx'
import { useStore } from '../../state/store.jsx'
import { getMedia, putMedia, deleteMedia, prepareImage } from '../../state/media.js'

export function Photo({ id }) {
  const [src, setSrc] = useState(null)
  useEffect(() => { getMedia(id).then(setSrc).catch(() => {}) }, [id])
  return src ? <img src={src} alt="Vision" className="h-full w-full rounded-xl object-cover" /> : <div className="h-full rounded-xl border border-line" />
}

export default function Collage() {
  const { data, set } = useStore()
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState('')
  const list = data.collage

  async function add(e) {
    const input = e.target, added = []
    setError('')
    for (const file of input.files) {
      try {
        const id = `img${Date.now()}${added.length}`
        await putMedia(id, await prepareImage(file))
        added.push({ id, size: 1 })
      } catch {
        setError(`Couldn’t add ${file.name}. Try a JPG, PNG or a GIF under 5 MB.`)
      }
    }
    set('collage', [...list, ...added])
    input.value = ''
  }
  const move = (i, n) => {
    const next = [...list]
    ;[next[i], next[i + n]] = [next[i + n], next[i]]
    set('collage', next)
  }

  return (
    <Card title="My Vision">
      <div className="grid auto-rows-[7rem] grid-flow-dense grid-cols-3 gap-2">
        {list.map((item, i) => (
          <div key={item.id} className={`relative ${item.size === 2 ? 'col-span-2 row-span-2' : ''}`}>
            <Photo id={item.id} />
            {editing && (
              <div className="absolute inset-x-0 bottom-0 flex justify-center gap-1 rounded-b-xl bg-card">
                <button className="size-8" aria-label="Move left" disabled={i === 0} onClick={() => move(i, -1)}>←</button>
                <button className="size-8" aria-label="Resize" onClick={() => set('collage', list.map((x) => x.id === item.id ? { ...x, size: x.size === 2 ? 1 : 2 } : x))}>⤢</button>
                <button className="size-8" aria-label="Move right" disabled={i === list.length - 1} onClick={() => move(i, 1)}>→</button>
                <button className="size-8" aria-label="Remove" onClick={() => { if (window.confirm('Remove this photo?')) { set('collage', list.filter((x) => x.id !== item.id)); deleteMedia(item.id).catch(() => {}) } }}>✕</button>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2 print:hidden">
        <label className="pill !bg-accent flex cursor-pointer items-center">Add photos
          <input type="file" accept="image/*" multiple className="sr-only" onChange={add} />
        </label>
        {list.length > 0 && <button className="pill" onClick={() => setEditing(!editing)}>{editing ? 'Done' : 'Edit collage'}</button>}
      </div>
      <p role="alert" className="mt-2 text-sm">{error}</p>
    </Card>
  )
}
