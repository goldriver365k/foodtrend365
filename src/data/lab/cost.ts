import type { IngredientPrice } from '../prices/types.ts'

/** 가격의 기준 단위를 계산 단위로 바꾼다. 예: 2kg -> 2000g, 10개 -> 10개 */
export function baseUnit(unit: string) {
  const match = /^(\d+(?:\.\d+)?)\s*(\D+)$/.exec(unit.trim())
  if (!match) return null
  const [, amount, name] = match
  const scale = name.toLowerCase() === 'kg' ? 1000 : name.toLowerCase() === 'l' ? 1000 : 1
  const label = name.toLowerCase() === 'kg' ? 'g' : name.toLowerCase() === 'l' ? 'ml' : name
  return { amount: Number(amount) * scale, label }
}

/** 사용량만큼의 재료비. 단위를 알 수 없으면 null */
export function ingredientCost(item: IngredientPrice, quantity: number) {
  const unit = baseUnit(item.unit)
  if (!unit || !(unit.amount > 0) || !(quantity >= 0)) return null
  return (item.price * quantity) / unit.amount
}
