/*
 * 사이트에 싣는 파일의 형식과 지수 계산.
 * 네이버 응답값(원본 시계열)은 메모리에서만 쓰고, 파일에는 계산한 지수만 담는다.
 */
import type { Period } from '../types.ts'

/** 네이버에서 받은 값을 기준 메뉴로 맞춘 시계열. 저장하지 않는다. */
export interface Series {
  /** 오래된 것부터 */
  dates: string[]
  /** 메뉴 id -> 기준 메뉴 평균 대비 검색량 */
  values: Record<string, number[]>
}

export interface PeriodIndex {
  /** 가장 최근 기간의 마지막 날짜 */
  endDate: string
  /** 메뉴 id -> 트렌드 지수(0~100). 첫 번째가 최근 기간이고 뒤로 갈수록 과거다. */
  values: Record<string, number[]>
}

export interface IndexSnapshot {
  collectedAt: string
  periods: Record<Period, PeriodIndex>
}

/** 화면에 보여주는 12개 기간과, 급상승 순위 변동을 계산할 때 더 필요한 2개 기간 */
const KEPT_PERIODS = 14
const SHOWN_PERIODS = 12

/**
 * 트렌드 지수(임시 산식): 100 × √(기간 평균 검색량 ÷ 최댓값).
 * 검색량 차이가 매우 커서 제곱근으로 완만하게 만든다. 최댓값은 최근 12개 기간에서 찾는다.
 */
function periodIndex({ dates, values }: Series, size: number): PeriodIndex {
  const periods = Math.min(KEPT_PERIODS, Math.floor(dates.length / size))
  const averages = Object.entries(values).map(([id, series]) => {
    const list = Array.from({ length: periods }, (_, offset) => {
      const end = dates.length - offset * size
      return series.slice(end - size, end).reduce((sum, v) => sum + v, 0) / size
    })
    return [id, list] as const
  })
  const max = averages.reduce((top, [, list]) => Math.max(top, ...list.slice(0, SHOWN_PERIODS)), 0)
  const toIndex = (v: number) =>
    max > 0 ? Math.min(100, Math.round(Math.sqrt(v / max) * 1000) / 10) : 0

  return {
    endDate: dates.at(-1) ?? '',
    values: Object.fromEntries(averages.map(([id, list]) => [id, list.map(toIndex)])),
  }
}

export function buildSnapshot(collectedAt: string, daily: Series, monthly: Series): IndexSnapshot {
  return {
    collectedAt,
    periods: {
      day: periodIndex(daily, 1),
      week: periodIndex(daily, 7),
      month: periodIndex(monthly, 1),
      year: periodIndex(monthly, 12),
    },
  }
}

export function indexer(snapshot: IndexSnapshot, period: Period) {
  const { endDate, values } = snapshot.periods[period]
  const length = Object.values(values)[0]?.length ?? 0
  return {
    endDate,
    periods: Math.min(SHOWN_PERIODS, length),
    has: (id: string) => id in values,
    index: (id: string, offset: number) => values[id]?.[offset] ?? 0,
  }
}
