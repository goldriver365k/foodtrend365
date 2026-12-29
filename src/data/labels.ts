import type { Chart, CountryFilter, Period, PlatformFilter } from './types'

export const CHART_LABELS: Record<Chart, string> = { top: 'TOP 100', hot: 'HOT 50', new: 'NEW 30' }
export const CHART_LIMITS: Record<Chart, number> = { top: 100, hot: 50, new: 30 }
export const CHART_DESCRIPTIONS: Record<Chart, string> = {
  top: '트렌드 지수가 높은 순',
  hot: '직전 기간보다 지수가 많이 오른 순',
  new: '새로 떠오른 메뉴의 지수 순',
}
export const PERIOD_LABELS: Record<Period, string> = { day: '일간', week: '주간', month: '월간', year: '연간' }
export const COUNTRY_LABELS: Record<CountryFilter, string> = {
  all: '전체 국가', overseas: '해외 전체', kr: '대한민국', us: '미국',
  jp: '일본', cn: '중국', th: '태국', vn: '베트남',
}
export const PLATFORM_LABELS: Record<PlatformFilter, string> = {
  all: '종합', sns: 'SNS 종합', instagram: '인스타그램', youtube: '유튜브',
  tiktok: '틱톡', naver: '네이버', google: '구글',
}
