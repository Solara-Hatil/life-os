import { createContext, useContext, useEffect, useState } from 'react'
import { load, save } from './storage.js'

const Store = createContext(null)

export function StoreProvider({ children }) {
  const [data, setData] = useState(load)
  const [saveFailed, setSaveFailed] = useState(false)

  useEffect(() => { setSaveFailed(!save(data)) }, [data])

  // set('header', { mood: 'Quiet' }) or set('tab', 'Vision')
  const set = (key, value) => setData((d) => {
    const patch = typeof value === 'object' && !Array.isArray(value)
    return { ...d, [key]: patch ? { ...d[key], ...value } : value }
  })

  return <Store.Provider value={{ data, set, replace: setData, saveFailed }}>{children}</Store.Provider>
}

export const useStore = () => useContext(Store)
