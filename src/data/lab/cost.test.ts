import { describe, expect, it } from 'vitest'
import { baseUnit, ingredientCost } from './cost'

const item = (unit: string, price: number) => ({
  id: '1', category: '', name: '', detail: '', date: '', previous: null, weekAgo: null, unit, price,
})

describe('원가 계산', () => {
  it('kg, L 는 g, ml 로 바꾸고 개수 단위는 그대로 쓴다', () => {
    expect(baseUnit('20kg')).toEqual({ amount: 20000, label: 'g' })
    expect(baseUnit('1L')).toEqual({ amount: 1000, label: 'ml' })
    expect(baseUnit('10개')).toEqual({ amount: 10, label: '개' })
    expect(baseUnit('1포기')).toEqual({ amount: 1, label: '포기' })
    expect(baseUnit('kg')).toBeNull()
  })

  it('사용량에 비례한 재료비를 계산한다', () => {
    expect(ingredientCost(item('20kg', 60000), 200)).toBe(600)
    expect(ingredientCost(item('10개', 5000), 2)).toBe(1000)
    expect(ingredientCost(item('', 5000), 2)).toBeNull()
  })
})
