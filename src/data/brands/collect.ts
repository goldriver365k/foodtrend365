/*
 * 공정거래위원회 가맹정보(공공데이터포털 15125467 브랜드 목록, 15110284 업종별 분포)에서 외식 브랜드를 받는다.
 * 사업자번호, 법인등록번호, 대표자 이름은 저장하지 않는다.
 */
import { request, type Options } from '../data-go-kr.ts'
import type { Brand, BrandSnapshot, SizeBucket } from './types.ts'

export const BRAND_LIST_URL = 'https://apis.data.go.kr/1130000/FftcBrandRlsInfo2_Service/getBrandinfo'
export const BRAND_STATS_URL =
  'https://apis.data.go.kr/1130000/FftcBrandIndutyDropFrcsStatsService/getBrandIndutyFrcsStats'

const INDUSTRY = '외식'
const PAGE_SIZE = 1000
const MAX_PAGES = 60

type Row = Record<string, string | number | undefined>

async function all(url: string, params: Record<string, string>, options: Options) {
  const rows: Row[] = []
  for (let page = 1; ; page++) {
    if (page > MAX_PAGES) throw new Error('자료가 예상보다 많아 중단했습니다.')
    const text = await request(url, { ...params, pageNo: String(page), numOfRows: String(PAGE_SIZE), resultType: 'json' }, options)
    let body: { resultCode?: string; resultMsg?: string; totalCount?: string | number; items?: unknown }
    try {
      const json = JSON.parse(text)
      body = json.response?.body ?? json
      const code = json.response?.header?.resultCode ?? body.resultCode
      if (code !== undefined && !['00', '0'].includes(String(code))) throw new Error()
    } catch {
      throw new Error(`예상과 다른 응답: ${text.slice(0, 300)}`)
    }
    const items = (body.items as { item?: Row | Row[] } | undefined)?.item ?? body.items ?? []
    const pageRows = (Array.isArray(items) ? items : [items]) as Row[]
    rows.push(...pageRows)
    const total = Number(body.totalCount)
    if (rows.length >= total) return rows
    if (!pageRows.length || !Number.isFinite(total)) throw new Error('자료를 끝까지 받지 못했습니다.')
  }
}

export async function collectBrands(key: string, options: Options = {}): Promise<BrandSnapshot> {
  const now = options.now ?? new Date()
  // 정보공개서는 한 해 늦게 올라오므로 최근 연도부터 자료가 있는 해를 찾는다.
  for (let year = now.getUTCFullYear() - 1; year >= now.getUTCFullYear() - 3; year--) {
    const rows = await all(BRAND_LIST_URL, { serviceKey: key, jngBizCrtraYr: String(year) }, options)
    const brands: Brand[] = rows
      .filter((row) => row.indutyLclasNm === INDUSTRY && row.brandNm)
      .map((row) => ({
        name: String(row.brandNm).trim(),
        industry: String(row.indutyMlsfcNm ?? '기타'),
        product: String(row.majrGdsNm ?? '').trim(),
        since: /^\d{4}/.exec(String(row.jngBizStrtDate ?? ''))?.[0] ?? '',
      }))
      .sort((a, b) => a.name.localeCompare(b.name, 'ko'))
    if (!brands.length) continue

    const stats = await all(BRAND_STATS_URL, { serviceKey: key, yr: String(year) }, options)
    const sizes: SizeBucket[] = stats
      .filter((row) => row.indutyLclasNm === INDUSTRY)
      .map((row) => ({
        label: String(row.frcsSeNm ?? ''),
        brands: Number(row.indutyJngSeBrandCnt),
        percent: Number(row.indutyLclasBrandCntRt),
      }))
      .filter((bucket) => bucket.label && Number.isFinite(bucket.brands))
    return { collectedAt: now.toISOString(), year, brands, sizes }
  }
  throw new Error('최근 3년에서 외식 브랜드 자료를 찾지 못했습니다.')
}
