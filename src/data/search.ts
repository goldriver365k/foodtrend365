import type { Menu } from './types'

const normalize = (text: string) => text.replace(/\s+/g, '').toLowerCase()

export function matchesSearch(menu: Menu, search: string) {
  const needle = normalize(search)
  return [menu.name, menu.category, menu.subcategory].some((v) => normalize(v).includes(needle))
}
