import { useState } from 'react'
import Card from '../../components/Card.jsx'
import { useStore } from '../../state/store.jsx'
import { downloadBackup, parseBackup, parseMedia } from '../../state/storage.js'
import { putMedia } from '../../state/media.js'

export default function Backup() {
  const { data, replace } = useStore()
  const [message, setMessage] = useState('')

  async function onFile(e) {
    const input = e.target
    const file = input.files[0]
    if (!file) return
    try {
      const text = await file.text()
      const next = parseBackup(text)
      if (window.confirm('Replace everything in the app with this backup?')) {
        for (const [id, url] of parseMedia(text)) await putMedia(id, url)
        replace(next)
        setMessage('Backup restored.')
      }
    } catch {
      setMessage('Couldn’t restore that file. Check that it’s a Life-OS backup.')
    }
    input.value = '' // lets you pick the same file again
  }

  return (
    <Card title="Backup">
      <p className="mb-3 opacity-70">Save a copy of your data, or restore one.</p>
      <div className="flex flex-wrap gap-2">
        <button className="pill !bg-accent" onClick={() => downloadBackup(data).catch(() => setMessage('Export failed: couldn’t read your photos.'))}>Export JSON</button>
        <label className="pill flex cursor-pointer items-center">
          Import JSON
          <input type="file" accept=".json,application/json" className="sr-only" onChange={onFile} />
        </label>
      </div>
      <p role="status" className="mt-3 text-sm">{message}</p>
    </Card>
  )
}
