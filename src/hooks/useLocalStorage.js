import { useEffect, useState } from 'react'

/**
 * useState gibi çalışır, ama değeri LocalStorage'da saklar.
 * Sayfa yenilense bile veriler kaybolmaz.
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw !== null ? JSON.parse(raw) : initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Depolama dolu veya gizli sekme kısıtlaması: uygulama çalışmaya devam eder
    }
  }, [key, value])

  return [value, setValue]
}
