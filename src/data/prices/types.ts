export interface IngredientPrice {
  id: string
  category: string
  name: string
  /** 품종 · 등급 */
  detail: string
  /** 가격의 기준 단위. 예: 20kg */
  unit: string
  /** 가장 최근 조사일 YYYY-MM-DD */
  date: string
  price: number
  /** 직전 조사일 가격. 없으면 null */
  previous: number | null
  /** 7일 이상 전의 가장 가까운 조사일 가격. 없으면 null */
  weekAgo: number | null
}

export interface PriceSnapshot {
  collectedAt: string
  region: string
  market: string
  items: IngredientPrice[]
}
