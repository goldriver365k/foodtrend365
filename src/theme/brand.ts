export const BRAND_ACCENTS = ['orange', 'jade', 'violet', 'pink'] as const
export type BrandAccent = (typeof BRAND_ACCENTS)[number]

function isBrandAccent(value: unknown): value is BrandAccent {
  return BRAND_ACCENTS.includes(value as BrandAccent)
}

/** 관리자 페이지는 저장한 설정값을 이 함수에 넘겨 강조 색상을 바꾼다. */
export function applyBrandAccent(value: unknown) {
  if (isBrandAccent(value)) document.documentElement.dataset.accent = value
}
