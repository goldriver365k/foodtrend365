export const CHARTS = ['top', 'hot', 'new'] as const
export const PERIODS = ['day', 'week', 'month', 'year'] as const
export const OVERSEAS_MARKETS = ['us', 'jp', 'cn', 'fr'] as const
export const SOURCES = ['instagram', 'youtube', 'tiktok', 'naver', 'google'] as const
export const CATEGORIES = [
  '한식', '분식', '중식', '일식', '양식', '아시안',
  '치킨', '버거·샌드위치', '카페·디저트', '베이커리', '음료', '주점',
] as const

export type Chart = (typeof CHARTS)[number]
export type Period = (typeof PERIODS)[number]
export type Market = 'kr' | (typeof OVERSEAS_MARKETS)[number]
export type Source = (typeof SOURCES)[number]
export type Category = (typeof CATEGORIES)[number]

/** kr = 국내 차트, overseas = 해외 트렌드 대상 국가 전체 */
export type CountryFilter = 'overseas' | Market
/** all = 종합, sns = 인스타그램·유튜브·틱톡 */
export type PlatformFilter = 'all' | 'sns' | Source

export interface Menu {
  id: string
  name: string
  category: Category
  subcategory: string
  /** 실제 음식 사진 주소. 없으면 자리표시 이미지를 그린다. */
  imageUrl?: string
}

export interface TrendScope {
  period: Period
  country: CountryFilter
  platform: PlatformFilter
}

export interface RankingQuery extends TrendScope {
  chart: Chart
  category: Category | 'all'
  /** 검색어. 있으면 차트 순위 제한 없이 전체에서 찾는다. */
  search: string
}

export interface RankingEntry {
  menu: Menu
  rank: number
  /** null 이면 신규 진입 */
  previousRank: number | null
  /** 0~100 */
  trendIndex: number
}

export type DataOrigin = 'demo' | 'live'

export interface RankingResult {
  origin: DataOrigin
  entries: RankingEntry[]
  /** 데이터의 출처·기준일 안내 */
  note?: string
  /** 이 조건의 데이터를 아직 수집하지 않을 때의 안내 */
  unavailable?: string
}

export interface MenuDetail {
  origin: DataOrigin
  menu: Menu
  trendIndex: number
  /** TOP 차트 전체 메뉴 기준 순위 */
  rank: number
  previousRank: number | null
  /** 오래된 것부터 */
  history: { label: string; trendIndex: number }[]
  bySource: { source: Source; trendIndex: number }[]
}

export interface TrendRepository {
  getRankings(query: RankingQuery, signal?: AbortSignal): Promise<RankingResult>
  /** 없는 메뉴면 null */
  getMenuDetail(id: string, scope: TrendScope, signal?: AbortSignal): Promise<MenuDetail | null>
  getMenus(ids: string[], signal?: AbortSignal): Promise<{ origin: DataOrigin; menus: Menu[] }>
}
