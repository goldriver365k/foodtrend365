import type { Period } from '../types.ts'

export interface Series {
  /** 오래된 것부터 */
  dates: string[]
  /** 메뉴 id -> 기준 메뉴 평균 대비 검색량 */
  values: Record<string, number[]>
}

export interface NaverSnapshot {
  collectedAt: string
  daily: Series
  monthly: Series
}

const PERIOD_SHAPE: Record<Period, { series: 'daily' | 'monthly'; size: number }> = {
  day: { series: 'daily', size: 1 },
  week: { series: 'daily', size: 7 },
  month: { series: 'monthly', size: 1 },
  year: { series: 'monthly', size: 12 },
}

/**
 * 트렌드 지수(임시 산식): 100 × √(기간 평균 검색량 ÷ 최댓값).
 * 검색량 차이가 매우 커서 제곱근으로 완만하게 만든다. 반환 함수의 offset 0 은 최근 기간이다.
 */
export function indexer(snapshot: NaverSnapshot, period: Period) {
  const { series, size } = PERIOD_SHAPE[period]
  const { dates, values } = snapshot[series]
  const periods = Math.min(12, Math.floor(dates.length / size))

  const average = (id: string, offset: number) => {
    const end = dates.length - offset * size
    const slice = values[id]?.slice(end - size, end) ?? []
    return slice.reduce((sum, v) => sum + v, 0) / size
  }

  let max = 0
  for (const id of Object.keys(values)) {
    for (let offset = 0; offset < periods; offset++) max = Math.max(max, average(id, offset))
  }

  return {
    periods,
    endDate: dates.at(-1) ?? '',
    index: (id: string, offset: number) =>
      max > 0 ? Math.round(Math.sqrt(average(id, offset) / max) * 1000) / 10 : 0,
  }
}
