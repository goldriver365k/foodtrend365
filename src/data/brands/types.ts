export interface Brand {
  name: string
  /** 업종 중분류 */
  industry: string
  /** 주요 상품 */
  product: string
  /** 가맹사업을 시작한 해 */
  since: string
}

export interface SizeBucket {
  /** 가맹점 수 구간 */
  label: string
  brands: number
  percent: number
}

export interface BrandSnapshot {
  collectedAt: string
  /** 가맹사업 기준년도 */
  year: number
  brands: Brand[]
  sizes: SizeBucket[]
}
