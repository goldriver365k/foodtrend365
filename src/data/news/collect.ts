/*
 * 정책브리핑 정책뉴스(공공데이터포털 15095335)에서 외식·식품 관련 기사의 제목과 원문 주소만 받는다.
 */
import { request, type Options } from '../data-go-kr.ts'
import type { NewsItem, NewsSnapshot } from './types.ts'

export const NEWS_URL = 'https://apis.data.go.kr/1371000/policyNewsService2/policyNewsList2'

const DAYS = 15
/** 한 번에 조회하는 기간 */
const WINDOW = 3
const DAY = 86_400_000
const KEYWORDS = /외식|음식점|식당|식품|식자재|식재료|농축수산|농축산|농산물|축산물|수산물|먹거리|급식|배달앱/

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }

function decode(text: string) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] !== '#') return ENTITIES[code] ?? match
    const point = code[1] === 'x' ? parseInt(code.slice(2), 16) : Number(code.slice(1))
    return point <= 0x10ffff ? String.fromCodePoint(point) : match
  })
}

function field(block: string, name: string) {
  const raw = new RegExp(`<${name}>([\\s\\S]*?)</${name}>`).exec(block)?.[1] ?? ''
  const cdata = /^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/.exec(raw)?.[1]
  return decode(cdata ?? raw).trim()
}

export function parseNews(xml: string): NewsItem[] {
  const code = field(xml, 'resultCode')
  if (!['0', '00'].includes(code)) throw new Error(`뉴스 API 오류: ${xml.slice(0, 300)}`)
  return [...xml.matchAll(/<NewsItem>([\s\S]*?)<\/NewsItem>/g)].flatMap(([, block]) => {
    const title = field(block, 'Title')
    const url = field(block, 'OriginalUrl')
    const headline = [title, field(block, 'SubTitle1'), field(block, 'SubTitle2')].join(' ')
    // ApproveDate 는 MM/DD/YYYY HH:MI:SS
    const date = /^(\d\d)\/(\d\d)\/(\d{4})/.exec(field(block, 'ApproveDate'))
    if (!title || !date || !/^https?:\/\//.test(url) || !KEYWORDS.test(headline)) return []
    return [{
      id: field(block, 'NewsItemId') || url,
      title,
      ministry: field(block, 'MinisterCode'),
      date: `${date[3]}-${date[1]}-${date[2]}`,
      url,
    }]
  })
}

export async function collectNews(key: string, options: Options = {}): Promise<NewsSnapshot> {
  const now = options.now ?? new Date()
  const kst = now.getTime() + 9 * 3600_000
  const ymd = (time: number) => new Date(time).toISOString().slice(0, 10).replaceAll('-', '')
  const items = new Map<string, NewsItem>()

  for (let start = DAYS - 1; start >= 0; start -= WINDOW) {
    const end = Math.max(0, start - WINDOW + 1)
    const xml = await request(
      NEWS_URL,
      { serviceKey: key, startDate: ymd(kst - start * DAY), endDate: ymd(kst - end * DAY) },
      options,
    )
    for (const item of parseNews(xml)) items.set(item.id, item)
  }

  return {
    collectedAt: now.toISOString(),
    items: [...items.values()].sort((a, b) => b.date.localeCompare(a.date)),
  }
}
