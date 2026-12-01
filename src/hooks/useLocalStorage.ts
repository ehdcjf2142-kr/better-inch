import { useEffect, useState } from 'react'

export function useLocalStorage<T extends object>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw === null ? initial : { ...initial, ...JSON.parse(raw) }
    } catch {
      return initial
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // 저장이 막힌 환경(시크릿 모드 등)에서는 세션 메모리로만 유지
    }
  }, [key, value])

  return [value, setValue] as const
}
