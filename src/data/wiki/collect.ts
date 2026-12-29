/*
 * 위키백과 문서 조회수 수집(Wikimedia Pageviews API, CC0).
 * https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/documentation/access-policy.html
 * 국가가 아니라 언어별 값이다. 원본 조회수는 저장하지 않고 지수만 남긴다.
 */
import type { CatalogMenu } from '../menus.ts'
import { buildSnapshot, type IndexSnapshot, type Series } from '../naver/snapshot.ts'
import { WIKI_LANGS, WIKI_TITLES, type WikiLang } from './titles.ts'

/** us = 영어, jp = 일본어, fr = 프랑스어 문서. overseas 는 세 언어의 합 */
export const MARKET_LANG = { us: 'en', jp: 'ja', fr: 'fr' } as const
export type WikiMarket = keyof typeof MARKET_LANG | 'overseas'

export interface WikiSnapshot {
  collectedAt: string
  markets: Record<WikiMarket, IndexSnapshot>
}

const BASE = 'https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article'
const USER_AGENT = 'menu-ranking-collector/0.1'
const ATTEMPTS = 6
const DAY = 86_400_000

const ymd = (date: Date) => date.toISOString().slice(0, 10).replaceAll('-', '')
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export interface Options {
  fetcher?: typeof fetch
  now?: Date
  /** 요청 사이 간격. 이용 정책에 따라 한 번에 하나씩 보낸다. */
  delay?: number
}

/** 2016-01-01 부터 그저께까지. 최근 하루는 아직 집계 중일 수 있다. */
export function viewRange(now: Date) {
  const end = new Date(Math.floor(now.getTime() / DAY) * DAY - 2 * DAY)
  return { start: new Date(Date.UTC(2016, 0, 1)), end }
}

async function fetchViews(
  lang: WikiLang,
  title: string,
  range: ReturnType<typeof viewRange>,
  { fetcher = fetch, delay = 1000 }: Options,
) {
  const article = encodeURIComponent(title.replaceAll(' ', '_'))
  const url = `${BASE}/${lang}.wikipedia/all-access/user/${article}/daily/${ymd(range.start)}/${ymd(range.end)}`

  for (let attempt = 1; ; attempt++) {
    await wait(delay)
    const response = await fetcher(url, {
      headers: { 'User-Agent': USER_AGENT },
      signal: AbortSignal.timeout(60_000),
    })
    // 404 는 그 기간에 조회 기록이 없다는 뜻이다.
    if (response.status === 404) return new Map<string, number>()
    if (response.ok) {
      const { items } = (await response.json()) as { items: { timestamp: string; views: number }[] }
      return new Map(items.map((item) => [item.timestamp.slice(0, 8), item.views]))
    }
    if (attempt >= ATTEMPTS || (response.status !== 429 && response.status < 500)) {
      throw new Error(`위키백과 API 오류 ${response.status}: ${lang} ${title}`)
    }
    const retryAfter = Number(response.headers.get('retry-after')) || 30
    await wait(delay && retryAfter * 1000)
  }
}

export async function collectWiki(menus: CatalogMenu[], options: Options = {}): Promise<WikiSnapshot> {
  const now = options.now ?? new Date()
  const range = viewRange(now)

  const days: Date[] = []
  for (let t = range.start.getTime(); t <= range.end.getTime(); t += DAY) days.push(new Date(t))
  const recent = days.slice(-100).map((d) => d.toISOString().slice(0, 10))
  // 다 지난 달만 월별 값으로 쓴다.
  const lastMonth = new Date(range.end.getTime() + DAY).toISOString().slice(0, 7)
  const months = [...new Set(days.map((d) => d.toISOString().slice(0, 7)))].filter((m) => m < lastMonth)

  const markets: WikiMarket[] = ['us', 'jp', 'fr', 'overseas']
  const daily = Object.fromEntries(markets.map((m) => [m, {} as Series['values']]))
  const monthly = Object.fromEntries(markets.map((m) => [m, {} as Series['values']]))
  const add = (target: Series['values'], id: string, values: number[]) => {
    target[id] = target[id] ? target[id].map((v, i) => v + values[i]) : values
  }

  for (const lang of WIKI_LANGS) {
    const market = markets.find((m) => m !== 'overseas' && MARKET_LANG[m] === lang)!
    for (const menu of menus) {
      const title = WIKI_TITLES[menu.name]?.[lang]
      if (!title) continue
      const views = await fetchViews(lang, title, range, options)

      const byDay = recent.map((date) => views.get(date.replaceAll('-', '')) ?? 0)
      const sums = new Map<string, number>()
      for (const [date, count] of views) {
        const month = `${date.slice(0, 4)}-${date.slice(4, 6)}`
        sums.set(month, (sums.get(month) ?? 0) + count)
      }
      const byMonth = months.map((month) => sums.get(month) ?? 0)

      for (const key of [market, 'overseas'] as const) {
        add(daily[key], menu.id, byDay)
        add(monthly[key], menu.id, byMonth)
      }
    }
  }

  const collectedAt = now.toISOString()
  return {
    collectedAt,
    markets: Object.fromEntries(
      markets.map((market) => [
        market,
        buildSnapshot(
          collectedAt,
          { dates: recent, values: daily[market] },
          { dates: months.map((m) => `${m}-01`), values: monthly[market] },
        ),
      ]),
    ) as WikiSnapshot['markets'],
  }
}
