import { useEffect, useState } from 'react'
import { useStore } from '../../state/store.jsx'
import { getMedia, putMedia, deleteMedia, prepareImage } from '../../state/media.js'

const BASE = {
  bordeaux: ['#f7f4f2', '#fffdfc', '#4a1120', '#24141a'],
  pink: ['#fbf0f1', '#fffafa', '#9b2d50', '#3a1520'],
  koi: ['#e6f1ee', '#fbfefd', '#14534f', '#102b2a'],
  ice: ['#f1f5f9', '#fdfeff', '#2f4f73', '#152536'],
}
const KEYS = [['page', 'Page'], ['card', 'Cards'], ['accent', 'Accent'], ['text', 'Text']]

export function CustomLook() {
  const { data, set } = useStore()
  const { theme, colors, bg } = data.look
  const [error, setError] = useState('')

  async function upload(period, input) {
    const file = input.files[0]
    if (!file) return
    setError('')
    try {
      await putMedia(`bg-${period}`, await prepareImage(file))
      set('look', { bg: { ...bg, [period]: Date.now() } })
    } catch {
      setError('Couldn’t use that file. Try a JPG, PNG or a GIF under 5 MB.')
    }
    input.value = ''
  }
  const reset = (period) => {
    const next = { ...bg }
    delete next[period]
    set('look', { bg: next })
    deleteMedia(`bg-${period}`).catch(() => {})
  }

  return (
    <details className="mt-3">
      <summary className="cursor-pointer">Custom colors and backgrounds</summary>
      <div className="mt-2 flex flex-wrap gap-3">
        {KEYS.map(([key, label], i) => (
          <label key={key} className="text-center text-sm">{label}
            <input type="color" className="block h-10 w-14" value={colors[key] ?? BASE[theme]?.[i] ?? BASE.bordeaux[i]} onChange={(e) => set('look', { colors: { ...colors, [key]: e.target.value } })} />
          </label>
        ))}
        <button className="pill self-end" onClick={() => set('look', { colors: {} })}>Reset colors</button>
      </div>
      {['Morning', 'Day', 'Evening'].map((p) => (
        <div key={p} className="mt-2 flex items-center gap-2">
          <span className="flex-1">{p} background</span>
          <label className="pill flex cursor-pointer items-center">{bg[p] ? 'Change' : 'Upload'}
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => upload(p, e.target)} />
          </label>
          <button className="pill disabled:opacity-40" disabled={!bg[p]} onClick={() => reset(p)}>Use original</button>
        </div>
      ))}
      <p role="alert" className="text-sm">{error}</p>
    </details>
  )
}

export function Background({ period, mood }) {
  const { data } = useStore()
  const stamp = data.look.bg[period]
  const [src, setSrc] = useState(null)
  useEffect(() => {
    let current = true
    setSrc(null)
    if (stamp) getMedia(`bg-${period}`).then((v) => current && setSrc(v)).catch(() => {})
    return () => { current = false }
  }, [period, stamp])
  return (
    <>
      {src && (
        <div aria-hidden="true" className="fixed inset-0 -z-20 bg-cover bg-center print:hidden"
          style={{ backgroundImage: `linear-gradient(color-mix(in srgb, var(--page) 60%, transparent), color-mix(in srgb, var(--page) 60%, transparent)), url("${src}")` }} />
      )}
      <div aria-hidden="true" className={`mood mood-${mood === 'Café' ? 'cafe' : mood.toLowerCase()} print:hidden`} />
    </>
  )
}
