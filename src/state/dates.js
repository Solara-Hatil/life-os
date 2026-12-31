import { useEffect, useState } from 'react'

export const dayKey = (d) => d.toLocaleDateString('en-CA') // 2027-01-31

// Re-renders when the date changes, so a new day starts fresh
export function useToday() {
  const [today, setToday] = useState(() => dayKey(new Date()))
  useEffect(() => {
    const id = setInterval(() => setToday(dayKey(new Date())), 30000)
    return () => clearInterval(id)
  }, [])
  return today
}

// Sunday to Saturday of the week containing `today`
export function weekOf(today) {
  const [y, m, d] = today.split('-').map(Number)
  const start = d - new Date(y, m - 1, d).getDay()
  return Array.from({ length: 7 }, (_, i) => dayKey(new Date(y, m - 1, start + i)))
}
