/*
 * NAVER API HUB 검색어 트렌드 수집.
 * 명세: https://api.ncloud-docs.com/docs/naver-api-hub-search-trend
 */
import { KEYWORD_ALIASES, type CatalogMenu } from '../menus.ts'
import { buildSnapshot, type IndexSnapshot, type Series } from './snapshot.ts'

export const SEARCH_TREND_URL = 'https://naverapihub.apigw.ntruss.com/search-trend/v1/search'

/*
 * ratio 는 한 요청 안에서 가장 큰 값을 100 으로 둔 상댓값이라, 요청끼리는 바로 비교할 수 없다.
 * 모든 요청에 같은 기준 메뉴를 넣고 그 값으로 나눠 하나의 척도로 맞춘다.
 */
export const ANCHOR_NAME = '김치찌개'
const GROUPS_PER_REQUEST = 5

export interface Credentials {
  clientId: string
  clientSecret: string
}

interface ApiResult {
  title: string
  data: { period: string; ratio: number }[]
}

const day = (date: Date) => date.toISOString().slice(0, 10)

function datesBetween(start: Date, end: Date, unit: 'date' | 'month') {
  const dates: string[] = []
  for (const d = new Date(start); d <= end; ) {
    dates.push(day(d))
    if (unit === 'date') d.setUTCDate(d.getUTCDate() + 1)
    else d.setUTCMonth(d.getUTCMonth() + 1)
  }
  return dates
}

/** 한국 시간 기준 어제까지 100일(일별), 지난달까지 2016년부터(월별) */
export function collectionRanges(now: Date) {
  const kst = new Date(now.getTime() + 9 * 3600_000)
  const [y, m, d] = [kst.getUTCFullYear(), kst.getUTCMonth(), kst.getUTCDate()]
  return {
    daily: { unit: 'date' as const, start: new Date(Date.UTC(y, m, d - 100)), end: new Date(Date.UTC(y, m, d - 1)) },
    monthly: { unit: 'month' as const, start: new Date(Date.UTC(2016, 0, 1)), end: new Date(Date.UTC(y, m, 0)) },
  }
}

export const keywordsOf = (name: string) => [
  ...new Set([name, name.replace(/\s+/g, ''), ...(KEYWORD_ALIASES[name] ?? [])]),
]

async function collectSeries(
  menus: CatalogMenu[],
  range: ReturnType<typeof collectionRanges>['daily' | 'monthly'],
  credentials: Credentials,
  fetcher: typeof fetch,
): Promise<Series> {
  const anchor = menus.find((menu) => menu.name === ANCHOR_NAME)
  if (!anchor) throw new Error(`기준 메뉴(${ANCHOR_NAME})가 목록에 없습니다.`)
  const others = menus.filter((menu) => menu !== anchor)
  const dates = datesBetween(range.start, range.end, range.unit)
  const values: Record<string, number[]> = {}

  for (let i = 0; i < others.length; i += GROUPS_PER_REQUEST - 1) {
    const batch = [anchor, ...others.slice(i, i + GROUPS_PER_REQUEST - 1)]
    const response = await fetcher(SEARCH_TREND_URL, {
      method: 'POST',
      headers: {
        'X-NCP-APIGW-API-KEY-ID': credentials.clientId,
        'X-NCP-APIGW-API-KEY': credentials.clientSecret,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        startDate: day(range.start),
        endDate: day(range.end),
        timeUnit: range.unit,
        keywordGroups: batch.map((menu) => ({ groupName: menu.id, keywords: keywordsOf(menu.name) })),
      }),
    })
    if (!response.ok) {
      throw new Error(`네이버 API 오류 ${response.status}: ${(await response.text()).slice(0, 300)}`)
    }
    const { results } = (await response.json()) as { results: ApiResult[] }

    const rows = batch.map((menu) => {
      const result = results?.find((item) => item.title === menu.id)
      if (!result) throw new Error(`네이버 응답에 ${menu.name} 결과가 없습니다.`)
      const byPeriod = new Map(result.data.map((point) => [point.period, point.ratio]))
      // 검색량이 없는 날짜는 응답에서 빠진다.
      return dates.map((date) => byPeriod.get(date) ?? 0)
    })

    // 100 이 여러 그룹에 있으면 그룹별 정규화라는 뜻이라 기준 메뉴 방식이 성립하지 않는다.
    if (rows.filter((row) => Math.max(...row) >= 99.99999).length > 1) {
      throw new Error('ratio 가 그룹별로 정규화된 것으로 보입니다. 지수 계산 방식을 다시 확인하세요.')
    }
    const anchorMean = rows[0].reduce((sum, v) => sum + v, 0) / rows[0].length
    if (!(anchorMean > 0)) throw new Error('기준 메뉴의 검색량이 0 이라 비교할 수 없습니다.')

    batch.forEach((menu, index) => {
      // 기준 메뉴는 요청마다 같으므로 처음 값만 쓴다.
      values[menu.id] ??= rows[index].map((v) => Number((v / anchorMean).toPrecision(6)))
    })
  }
  return { dates, values }
}

export async function collectNaver(
  menus: CatalogMenu[],
  credentials: Credentials,
  { fetcher = fetch, now = new Date() }: { fetcher?: typeof fetch; now?: Date } = {},
): Promise<IndexSnapshot> {
  const ranges = collectionRanges(now)
  const daily = await collectSeries(menus, ranges.daily, credentials, fetcher)
  const monthly = await collectSeries(menus, ranges.monthly, credentials, fetcher)
  return buildSnapshot(now.toISOString(), daily, monthly)
}
