import { CHART_LIMITS } from '../labels'
import { MENUS, toMenu, type CatalogMenu } from '../menus'
import { matchesSearch } from '../search'
import type { TrendRepository, TrendScope } from '../types'
import { indexer, type IndexSnapshot } from './snapshot'

const unsupported = ({ country, platform }: TrendScope) =>
  country !== 'kr'
    ? '해외 데이터는 아직 수집하지 않습니다.'
    : platform !== 'all' && platform !== 'naver'
      ? '이 출처의 데이터는 아직 수집하지 않습니다.'
      : null

function ranksBy(menus: CatalogMenu[], value: (id: string) => number) {
  const sorted = [...menus].sort((a, b) => value(b.id) - value(a.id) || a.id.localeCompare(b.id))
  return new Map(sorted.map((menu, index) => [menu.id, index + 1]))
}

/** scripts/collect-naver.ts 가 만든 파일을 읽어 순위를 계산한다. 실패하면 오류를 던진다. */
export function createNaverRepository(
  url: string,
  fetcher: typeof fetch = (input, init) => fetch(input, init),
): TrendRepository {
  async function load(signal?: AbortSignal) {
    const response = await fetcher(url, { signal, cache: 'no-cache' })
    if (!response.ok) throw new Error(`수집 데이터 오류 (${response.status})`)
    const snapshot = (await response.json()) as IndexSnapshot
    const periods = snapshot?.periods
    if (!periods || ![periods.day, periods.week, periods.month, periods.year].every((p) => p?.values)) {
      throw new Error('수집 데이터 형식이 올바르지 않습니다.')
    }
    return snapshot
  }

  return {
    async getRankings({ chart, category, search, ...scope }, signal) {
      const unavailable = unsupported(scope)
      if (unavailable) return { origin: 'live', entries: [], unavailable }

      const snapshot = await load(signal)
      const { index, endDate, has } = indexer(snapshot, scope.period)
      const pool = MENUS.filter(
        (menu) =>
          has(menu.id) &&
          (category === 'all' || menu.category === category) &&
          (chart !== 'new' || menu.isNewTrend),
      )
      const value = (offset: number) => (id: string) =>
        chart === 'hot' ? index(id, offset) - index(id, offset + 1) : index(id, offset)
      const current = ranksBy(pool, value(0))
      const previous = ranksBy(pool, value(1))
      const entries = pool
        .map((menu) => ({
          menu: toMenu(menu),
          rank: current.get(menu.id)!,
          previousRank: previous.get(menu.id)!,
          trendIndex: index(menu.id, 0),
        }))
        .sort((a, b) => a.rank - b.rank)

      return {
        origin: 'live',
        note: `네이버 검색량 기준 · ${endDate.slice(0, scope.period === 'day' || scope.period === 'week' ? 10 : 7)}까지`,
        entries: search.trim()
          ? entries.filter((entry) => matchesSearch(entry.menu, search))
          : entries.slice(0, CHART_LIMITS[chart]),
      }
    },

    async getMenuDetail(id, scope, signal) {
      const menu = MENUS.find((item) => item.id === id)
      if (!menu) return null
      const unavailable = unsupported(scope)
      if (unavailable) throw new Error(unavailable)

      const snapshot = await load(signal)
      const { index, periods, has } = indexer(snapshot, scope.period)
      if (!has(id)) return null
      const pool = MENUS.filter((item) => has(item.id))
      const unit = { day: '일', week: '주', month: '개월', year: '년' }[scope.period]

      return {
        origin: 'live',
        menu: toMenu(menu),
        trendIndex: index(id, 0),
        rank: ranksBy(pool, (m) => index(m, 0)).get(id)!,
        previousRank: ranksBy(pool, (m) => index(m, 1)).get(id)!,
        history: Array.from({ length: periods }, (_, i) => periods - 1 - i).map((offset) => ({
          label: offset === 0 ? '최근' : `${offset}${unit} 전`,
          trendIndex: index(id, offset),
        })),
        bySource: [{ source: 'naver', trendIndex: index(id, 0) }],
      }
    },

    async getMenus(ids) {
      return { origin: 'live', menus: MENUS.filter((menu) => ids.includes(menu.id)).map(toMenu) }
    },
  }
}
