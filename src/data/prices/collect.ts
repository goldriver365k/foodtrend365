/*
 * 한국농수산식품유통공사 지역별 품목별 도·소매 가격(공공데이터포털 15156062) 수집.
 * 서울 소매가의 최근 30일 조사값을 받아 품목별 최신 가격과 비교 가격을 만든다.
 */
import type { IngredientPrice, PriceSnapshot } from './types.ts'

export const PRICE_URL = 'https://apis.data.go.kr/B552845/perRegion/price'
const SEOUL = '1101'
const RETAIL = '01'
const PAGE_SIZE = 1000
const MAX_PAGES = 30
const ATTEMPTS = 5

type Row = Record<string, string | undefined>

const DAY = 86_400_000
const ymd = (date: Date) => date.toISOString().slice(0, 10).replaceAll('-', '')
const isoDate = (value: string) => `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`
const toPrice = (value: string | undefined) => Number(String(value ?? '').replaceAll(',', ''))

/** 해외 서버에서는 접속이 가끔 실패한다. 연결 자체가 안 될 때만 다시 시도한다. */
async function fetchWithRetry(url: URL, fetcher: typeof fetch, retryDelay: number) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fetcher(url, { signal: AbortSignal.timeout(60_000) })
    } catch (error) {
      if (attempt >= ATTEMPTS) throw error
      await new Promise((resolve) => setTimeout(resolve, retryDelay * attempt))
    }
  }
}

export function summarize(rows: Row[]): IngredientPrice[] {
  const groups = new Map<string, Row[]>()
  for (const row of rows) {
    if (!row.item_cd || !row.item_nm || !row.exmn_ymd || !(toPrice(row.exmn_dd_avg_prc) > 0)) continue
    const id = [row.item_cd, row.vrty_cd, row.grd_cd].join('-')
    const group = groups.get(id)
    if (group) group.push(row)
    else groups.set(id, [row])
  }

  return [...groups]
    .map(([id, group]) => {
      // 최신 조사일이 앞에 온다. YYYYMMDD 는 문자열 순서가 날짜 순서다.
      const sorted = group.sort((a, b) => b.exmn_ymd!.localeCompare(a.exmn_ymd!))
      const latest = sorted[0]
      const date = isoDate(latest.exmn_ymd!)
      const cutoff = ymd(new Date(Date.parse(date) - 7 * DAY))
      const previous = sorted.find((row) => row.exmn_ymd! < latest.exmn_ymd!)
      const weekAgo = sorted.find((row) => row.exmn_ymd! <= cutoff)
      return {
        id,
        category: latest.ctgry_nm ?? '기타',
        name: latest.item_nm!,
        detail: [latest.vrty_nm, latest.grd_nm].filter(Boolean).join(' · '),
        unit: `${latest.unit_sz ?? ''}${latest.unit ?? ''}`,
        date,
        price: toPrice(latest.exmn_dd_avg_prc),
        previous: previous ? toPrice(previous.exmn_dd_avg_prc) : null,
        weekAgo: weekAgo ? toPrice(weekAgo.exmn_dd_avg_prc) : null,
      }
    })
    .sort((a, b) => a.id.localeCompare(b.id))
}

export async function collectPrices(
  key: string,
  {
    fetcher = fetch,
    now = new Date(),
    retryDelay = 10_000,
  }: { fetcher?: typeof fetch; now?: Date; retryDelay?: number } = {},
): Promise<PriceSnapshot> {
  const kst = now.getTime() + 9 * 3600_000
  const rows: Row[] = []

  for (let page = 1; ; page++) {
    if (page > MAX_PAGES) throw new Error('자료가 예상보다 많아 중단했습니다.')
    const url = new URL(PRICE_URL)
    url.search = new URLSearchParams({
      serviceKey: key,
      returnType: 'json',
      pageNo: String(page),
      numOfRows: String(PAGE_SIZE),
      'cond[exmn_ymd::GTE]': ymd(new Date(kst - 30 * DAY)),
      'cond[exmn_ymd::LTE]': ymd(new Date(kst)),
      'cond[sgg_cd::EQ]': SEOUL,
      'cond[se_cd::EQ]': RETAIL,
    }).toString()

    const response = await fetchWithRetry(url, fetcher, retryDelay)
    const text = await response.text()
    if (!response.ok) throw new Error(`가격 API 오류 ${response.status}: ${text.slice(0, 300)}`)

    let body: { totalCount?: number | string; items?: { item?: Row[] } } | undefined
    try {
      body = JSON.parse(text).response.body
    } catch {
      body = undefined
    }
    if (!body) throw new Error(`예상과 다른 응답: ${text.slice(0, 300)}`)

    const pageRows = body.items?.item ?? []
    rows.push(...pageRows)
    const total = Number(body.totalCount)
    if (rows.length >= total) break
    // 중간에 끊긴 자료로 순위를 만들지 않는다.
    if (!pageRows.length || !Number.isFinite(total)) throw new Error('자료를 끝까지 받지 못했습니다.')
  }

  const items = summarize(rows)
  if (!items.length) throw new Error('받은 가격 자료가 없습니다.')
  return { collectedAt: now.toISOString(), region: '서울', market: '소매', items }
}
