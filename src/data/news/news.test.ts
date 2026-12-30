import { describe, expect, it } from 'vitest'
import { collectBrands } from '../brands/collect'
import { collectNews, parseNews } from './collect'

const item = (id: string, title: string, url = 'https://www.korea.kr/x') =>
  `<NewsItem><NewsItemId>${id}</NewsItemId><ApproveDate>12/29/2026 10:00:00</ApproveDate><Title><![CDATA[${title}]]></Title><MinisterCode>농림축산식품부</MinisterCode><OriginalUrl>${url}</OriginalUrl></NewsItem>`
const xml = (...items: string[]) =>
  `<response><header><resultCode>0</resultCode></header><body>${items.join('')}</body></response>`

describe('정책뉴스 수집', () => {
  it('외식·식품 기사만 남기고 안전하지 않은 주소는 버린다', () => {
    const items = parseNews(
      xml(item('1', '외식업 &amp; 지원'), item('2', '철도 개통'), item('3', '식품 안전', 'javascript:alert(1)')),
    )
    expect(items).toEqual([
      { id: '1', title: '외식업 & 지원', ministry: '농림축산식품부', date: '2026-12-29', url: 'https://www.korea.kr/x' },
    ])
  })

  it('기간을 나눠 받고 중복을 없앤다. 오류 응답은 실패다', async () => {
    let calls = 0
    const fetcher: typeof fetch = async () => (calls++, new Response(xml(item('1', '외식 물가'))))
    expect((await collectNews('k', { fetcher })).items).toHaveLength(1)
    expect(calls).toBe(5)
    await expect(collectNews('k', { fetcher: async () => new Response('<error/>') })).rejects.toThrow('뉴스 API')
  })
})

describe('브랜드 수집', () => {
  it('외식 브랜드만 남기고 사업자 정보는 저장하지 않는다', async () => {
    const fetcher: typeof fetch = async (input) => {
      const stats = String(input).includes('Stats')
      const rows = stats
        ? [{ indutyLclasNm: '외식', frcsSeNm: '10개 미만', indutyJngSeBrandCnt: '7', indutyLclasBrandCntRt: '70' }]
        : [
            { brandNm: '나분식', indutyLclasNm: '외식', indutyMlsfcNm: '분식', brno: '123', jnghdqrtrsRprsvNm: '홍길동' },
            { brandNm: '가학원', indutyLclasNm: '서비스' },
          ]
      return Response.json({ resultCode: '00', totalCount: rows.length, items: rows })
    }
    const snapshot = await collectBrands('k', { fetcher, now: new Date('2026-12-30T00:00:00Z') })
    expect(snapshot.year).toBe(2025)
    expect(snapshot.brands).toEqual([{ name: '나분식', industry: '분식', product: '', since: '' }])
    expect(snapshot.sizes).toEqual([{ label: '10개 미만', brands: 7, percent: 70 }])
    expect(JSON.stringify(snapshot)).not.toMatch(/홍길동|123"/)
  })
})
