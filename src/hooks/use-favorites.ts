import { useSyncExternalStore } from 'react'

const KEY = 'foodtrend365:favorites'
const listeners = new Set<() => void>()

function read(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(value) ? value.filter((v) => typeof v === 'string') : []
  } catch {
    return []
  }
}

let favorites = read()

function emit(next: string[]) {
  favorites = next
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY) emit(read())
  }
  listeners.add(listener)
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

function toggle(id: string) {
  const next = favorites.includes(id) ? favorites.filter((v) => v !== id) : [...favorites, id]
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // 저장이 막힌 브라우저에서는 이번 방문 동안만 유지한다.
  }
  emit(next)
}

/** 로그인 기능 전까지 관심 메뉴는 이 브라우저에만 저장한다. */
export function useFavorites() {
  const ids = useSyncExternalStore(subscribe, () => favorites)
  return { ids, has: (id: string) => ids.includes(id), toggle }
}
