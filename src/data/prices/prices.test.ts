import { describe, expect, it } from 'vitest'
import { collectPrices } from './collect'

const row = (exmn_ymd: string, price: string, extra: Record<string, string> = {}) => ({
  exmn_ymd,
  exmn_dd_avg_prc: price,
  item_cd: '111',
  item_nm: '쌀',
  vrty_cd: '01',
  vrty_nm: '20kg',
  grd_cd: '04',
  grd_nm: '상품',
  ctgry_nm: '식량작물',
  unit: 'kg',
  unit_sz: '20',
  ...extra,
})

const paged = (pages: unknown[][], total: number): typeof fetch => async (input) => {
  const page = Number(new URL(String(input)).searchParams.get('pageNo'))
  return new Response(
    JSON.stringify({ response: { body: { totalCount: total, items: { item: pages[page - 1] ?? [] } } } }),
  )
}

describe('식재료 가격 수집', () => {
  it('여러 쪽을 모아 최신 가격과 직전·1주 전 가격을 만든다', async () => {
    const snapshot = await collectPrices('key', {
      fetcher: paged(
        [
          [row('20260301', '60000'), row('20260310', '64,000')],
          [row('20260309', '63000'), row('20260310', '0', { item_cd: '222' })],
        ],
        4,
      ),
    })
    expect(snapshot.items).toHaveLength(1)
    expect(snapshot.items[0]).toMatchObject({
      name: '쌀',
      unit: '20kg',
      date: '2026-03-10',
      price: 64000,
      previous: 63000,
      weekAgo: 60000,
    })
  })

  it('접속이 실패하면 다시 시도하고, 계속 실패하면 멈춘다', async () => {
    let calls = 0
    const ok = paged([[row('20260310', '100')]], 1)
    const flaky: typeof fetch = async (input, init) => {
      if (++calls < 3) throw new TypeError('fetch failed')
      return ok(input, init)
    }
    await expect(collectPrices('key', { fetcher: flaky, retryDelay: 0 })).resolves.toBeDefined()

    calls = -100
    await expect(collectPrices('key', { fetcher: flaky, retryDelay: 0 })).rejects.toThrow('fetch failed')
    expect(calls).toBe(-95)
  })

  it('자료가 끝까지 오지 않으면 실패한다', async () => {
    await expect(collectPrices('key', { fetcher: paged([[row('20260301', '1')]], 5) })).rejects.toThrow(
      '끝까지',
    )
  })
})
