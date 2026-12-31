import { useState } from 'react'

export default function AddRow({ placeholder, button = 'Add', onAdd }) {
  const [text, setText] = useState('')
  return (
    <form className="mt-3 flex gap-2" onSubmit={(e) => {
      e.preventDefault()
      if (!text.trim()) return
      onAdd(text.trim())
      setText('')
    }}>
      <input className="field" aria-label={placeholder} placeholder={placeholder} value={text} onChange={(e) => setText(e.target.value)} />
      <button className="pill">{button}</button>
    </form>
  )
}
