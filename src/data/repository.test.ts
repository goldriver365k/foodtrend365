import { describe, expect, it } from 'vitest'
import { demoRepository } from './demo/demo-repository'
import { createHttpRepository } from './http-repository'
import type { RankingQuery } from './types'

const query: RankingQuery = {
  chart: 'top', period: 'day', country: 'kr', platform: 'all', category: 'all', search: '',
}
const names = async (patch: Partial<RankingQuery>) =>
  (await demoRepository.getRankings({ ...query, ...patch })).entries.map((e) => e.menu.name)

describe('demo repository', () => {
  it('limits each chart and ranks from 1', async () => {
    for (const [chart, size] of [['top', 100], ['hot', 50], ['new', 30]] as const) {
      const { entries, origin } = await demoRepository.getRankings({ ...query, chart })
      expect(origin).toBe('demo')
      expect(entries.map((e) => e.rank)).toEqual(Array.from({ length: size }, (_, i) => i + 1))
    }
  })

  it.each([
    { period: 'week' },
    { country: 'us' },
    { country: 'jp' },
    { country: 'cn' },
    { country: 'fr' },
    { country: 'overseas' },
    { platform: 'tiktok' },
    { platform: 'sns' },
  ] as Partial<RankingQuery>[])('changes the order for %o', async (patch) => {
    expect(await names(patch)).not.toEqual(await names({}))
  })

  it('filters by category', async () => {
    const { entries } = await demoRepository.getRankings({ ...query, category: '치킨' })
    expect(entries.length).toBeGreaterThan(0)
    expect(entries.every((e) => e.menu.category === '치킨')).toBe(true)
  })

  it('searches every menu ignoring spaces and keeps real ranks', async () => {
    const all = await demoRepository.getRankings({ ...query, search: '로제떡볶이' })
    expect(all.entries.map((e) => e.menu.name)).toEqual(['로제 떡볶이'])
    const detail = await demoRepository.getMenuDetail(all.entries[0].menu.id, query)
    expect(detail?.rank).toBe(all.entries[0].rank)
  })

  it('returns null for an unknown menu', async () => {
    expect(await demoRepository.getMenuDetail('nope', query)).toBeNull()
  })
})

describe('http repository', () => {
  const respond = (body: unknown, status = 200) =>
    createHttpRepository('https://api.test/', async () => new Response(JSON.stringify(body), { status }))

  it('throws instead of substituting demo data', async () => {
    await expect(respond({}, 500).getRankings(query)).rejects.toThrow('500')
    await expect(respond({ nope: 1 }).getRankings(query)).rejects.toThrow()
  })

  it('marks successful responses as live', async () => {
    await expect(respond({ entries: [] }).getRankings(query)).resolves.toEqual({
      origin: 'live',
      entries: [],
    })
  })
})
