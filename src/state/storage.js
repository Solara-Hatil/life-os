import { defaults } from './defaults.js'
import { getMedia } from './media.js'

const KEY = 'life-os-2027'
const VERSION = 1
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)

// Saved values win; missing or wrong-typed ones fall back to the defaults
export function merge(base, saved) {
  if (saved === undefined) return base
  if (Array.isArray(base)) return Array.isArray(saved) ? saved : base
  if (isObject(base)) {
    if (!isObject(saved)) return base
    const out = { ...saved }
    for (const k in base) out[k] = merge(base[k], saved[k])
    return out
  }
  return typeof saved === typeof base ? saved : base
}

export function load() {
  let raw = null
  try {
    raw = localStorage.getItem(KEY)
    return raw ? merge(defaults, JSON.parse(raw).data) : defaults
  } catch {
    // keep a copy of unreadable data before it gets overwritten
    try { if (raw) localStorage.setItem(KEY + '-damaged', raw) } catch { /* storage full or blocked */ }
    return defaults
  }
}

export function save(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ version: VERSION, data }))
    return true
  } catch {
    return false
  }
}

export async function downloadBackup(data) {
  const media = {}
  const ids = [...data.collage.map((c) => c.id), ...Object.keys(data.look.bg).map((p) => `bg-${p}`)]
  for (const id of ids) media[id] = await getMedia(id)
  const file = { app: KEY, version: VERSION, data, media }
  const url = URL.createObjectURL(new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `life-os-backup-${new Date().toLocaleDateString('en-CA')}.json`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function parseBackup(text) {
  const file = JSON.parse(text)
  if (file?.app !== KEY || !isObject(file.data)) throw new Error('Not a Life-OS backup')
  return merge(defaults, file.data)
}

export function parseMedia(text) {
  return Object.entries(JSON.parse(text).media ?? {})
    .filter(([, v]) => typeof v === 'string' && v.startsWith('data:image/'))
}
