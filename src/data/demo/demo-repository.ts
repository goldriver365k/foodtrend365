import { CHART_LIMITS } from '../labels'
import { matchesSearch } from '../search'
import {
  MARKETS,
  SOURCES,
  type CountryFilter,
  type Menu,
  type Period,
  type PlatformFilter,
  type RankingEntry,
  type TrendRepository,
  type TrendScope,
} from '../types'
import { DEMO_MENUS, type DemoMenu } from './menus'

/** 문자열에서 항상 같은 0~1 값을 만든다(FNV-1a). */
function noise(key: string) {
  let hash = 2166136261
  for (let i = 0; i < key.length; i++) {
    hash = Math.imul(hash ^ key.charCodeAt(i), 16777619)
  }
  hash ^= hash >>> 15
  hash = Math.imul(hash, 2246822507)
  hash ^= hash >>> 13
  return (hash >>> 0) / 4294967295
}

function marketsOf(country: CountryFilter) {
  if (country === 'all') return MARKETS
  if (country === 'overseas') return MARKETS.filter((m) => m !== 'kr')
  return [country]
}

function sourcesOf(platform: PlatformFilter) {
  if (platform === 'all') return SOURCES
  if (platform === 'sns') return ['instagram', 'youtube', 'tiktok'] as const
  return [platform]
}

/** offset: 0 = 이번 기간, 1 = 직전 기간 ... */
function score(menu: Menu, { period, country, platform }: TrendScope, offset: number) {
  const markets = marketsOf(country)
  const sources = sourcesOf(platform)
  let sum = 0
  for (const market of markets) {
    for (const source of sources) {
      sum +=
        noise(`${menu.id}|${market}`) * 14 +
        noise(`${menu.id}|${source}`) * 14 +
        noise(`${menu.id}|${market}|${source}|${period}|${offset}`) * 22
    }
  }
  const value = 20 + noise(menu.id) * 40 + sum / (markets.length * sources.length)
  return Math.round(Math.min(100, value) * 10) / 10
}

function ranksBy(menus: DemoMenu[], value: (menu: DemoMenu) => number) {
  const sorted = menus
    .map((menu) => ({ menu, value: value(menu) }))
    .sort((a, b) => b.value - a.value || a.menu.id.localeCompare(b.menu.id))
  return new Map(sorted.map((item, index) => [item.menu.id, index + 1]))
}

function isDebut(menu: DemoMenu, period: Period) {
  return menu.isNewTrend && noise(`${menu.id}|${period}|debut`) < 0.2
}

function toMenu({ isNewTrend: _, ...menu }: DemoMenu): Menu {
  return menu
}

export const demoRepository: TrendRepository = {
  async getRankings({ chart, category, search, ...scope }) {
    const pool = DEMO_MENUS.filter(
      (menu) =>
        (category === 'all' || menu.category === category) && (chart !== 'new' || menu.isNewTrend),
    )
    const value = (offset: number) => (menu: DemoMenu) =>
      chart === 'hot'
        ? score(menu, scope, offset) - score(menu, scope, offset + 1)
        : score(menu, scope, offset)
    const current = ranksBy(pool, value(0))
    const previous = ranksBy(
      pool.filter((menu) => !isDebut(menu, scope.period)),
      value(1),
    )

    let entries: RankingEntry[] = pool
      .map((menu) => ({
        menu: toMenu(menu),
        rank: current.get(menu.id)!,
        previousRank: previous.get(menu.id) ?? null,
        trendIndex: score(menu, scope, 0),
      }))
      .sort((a, b) => a.rank - b.rank)

    entries = search.trim()
      ? entries.filter((entry) => matchesSearch(entry.menu, search))
      : entries.slice(0, CHART_LIMITS[chart])

    return { origin: 'demo', entries }
  },

  async getMenuDetail(id, scope) {
    const menu = DEMO_MENUS.find((item) => item.id === id)
    if (!menu) return null

    const unit = { day: '일', week: '주', month: '개월', year: '년' }[scope.period]
    const current = ranksBy(DEMO_MENUS, (m) => score(m, scope, 0))
    const previous = ranksBy(
      DEMO_MENUS.filter((m) => !isDebut(m, scope.period)),
      (m) => score(m, scope, 1),
    )

    return {
      origin: 'demo',
      menu: toMenu(menu),
      trendIndex: score(menu, scope, 0),
      rank: current.get(id)!,
      previousRank: previous.get(id) ?? null,
      history: Array.from({ length: 12 }, (_, i) => 11 - i).map((offset) => ({
        label: offset === 0 ? '현재' : `${offset}${unit} 전`,
        trendIndex: score(menu, scope, offset),
      })),
      bySource: SOURCES.map((source) => ({
        source,
        trendIndex: score(menu, { ...scope, platform: source }, 0),
      })),
    }
  },

  async getMenus(ids) {
    const menus = ids.flatMap((id) => DEMO_MENUS.filter((menu) => menu.id === id).map(toMenu))
    return { origin: 'demo', menus }
  },
}
