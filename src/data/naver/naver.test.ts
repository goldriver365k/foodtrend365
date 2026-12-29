import { describe, expect, it } from 'vitest'
import { KEYWORD_ALIASES, MENUS } from '../menus'
import type { RankingQuery } from '../types'
import { collectNaver, collectionRanges, keywordsOf } from './collect'
import { createNaverRepository } from './snapshot-repository'

const credentials = { clientId: 'id', clientSecret: 'secret' }
const now = new Date('2026-03-15T00:00:00Z')

/** 실제 API 처럼 요청 안의 최댓값을 100 으로 맞춰 돌려준다. 뒤 메뉴일수록 검색량이 많다. */
function fakeApi(perGroup = false) {
  const requests: { keywordGroups: { groupName: string; keywords: string[] }[] }[] = []
  const fetcher: typeof fetch = async (_, init) => {
    const body = JSON.parse(String(init?.body))
    requests.push(body)
    const period = body.endDate.slice(0, 8) + (body.timeUnit === 'month' ? '01' : body.endDate.slice(8))
    const volume = (id: string) => Number(id.slice(-3))
    const max = Math.max(...body.keywordGroups.map((g: { groupName: string }) => volume(g.groupName)))
    const results = body.keywordGroups.map((g: { groupName: string }) => ({
      title: g.groupName,
      data: [{ period, ratio: perGroup ? 100 : (volume(g.groupName) / max) * 100 }],
    }))
    return new Response(JSON.stringify({ results }))
  }
  return { fetcher, requests }
}

const query: RankingQuery = {
  chart: 'top', period: 'day', country: 'kr', platform: 'all', category: 'all', search: '',
}

describe('naver collector', () => {
  it('uses yesterday and last month in Korean time', () => {
    const { daily, monthly } = collectionRanges(new Date('2026-02-28T16:00:00Z'))
    expect(daily.end.toISOString().slice(0, 10)).toBe('2026-02-28')
    expect(monthly.end.toISOString().slice(0, 10)).toBe('2026-02-28')
  })

  it('stays within API limits and puts separate requests on one scale', async () => {
    const { fetcher, requests } = fakeApi()
    const snapshot = await collectNaver(MENUS, credentials, { fetcher, now })
    expect(requests.every((r) => r.keywordGroups.length <= 5)).toBe(true)
    const latest = (id: string) => snapshot.periods.day.values[id][0]
    // 서로 다른 요청에 속한 메뉴끼리도 검색량 비율이 유지된다(지수는 비율의 제곱근).
    expect(latest('menu-150') / latest('menu-050')).toBeCloseTo(Math.sqrt(3), 2)

    // 파일에는 지수만 담고 네이버 원본 시계열은 남기지 않는다.
    expect(Object.keys(snapshot).sort()).toEqual(['collectedAt', 'periods'])
    const all = Object.values(snapshot.periods).flatMap((p) => Object.values(p.values))
    expect(all.every((list) => list.length <= 14 && list.every((v) => v >= 0 && v <= 100))).toBe(true)

    const repo = createNaverRepository('/x', async () => new Response(JSON.stringify(snapshot)))
    const result = await repo.getRankings(query)
    expect(result.entries[0]).toMatchObject({ rank: 1, trendIndex: 100 })
    expect(result.entries[0].menu.id).toBe(MENUS.at(-1)!.id)
    expect(result.entries).toHaveLength(100)
    expect(result.note).toContain('2026-03-14')
    expect((await repo.getMenuDetail('menu-010', query))?.bySource).toHaveLength(1)
  })

  it('refuses per-group normalised ratios and API errors', async () => {
    await expect(collectNaver(MENUS, credentials, { fetcher: fakeApi(true).fetcher, now })).rejects.toThrow('정규화')
    const failing: typeof fetch = async () => new Response('limit', { status: 429 })
    await expect(collectNaver(MENUS, credentials, { fetcher: failing, now })).rejects.toThrow('429')
  })

  it('never invents data for uncollected scopes or a missing file', async () => {
    const repo = createNaverRepository('/x', async () => new Response('', { status: 404 }))
    await expect(repo.getRankings(query)).rejects.toThrow('404')
    for (const patch of [{ country: 'us' }, { platform: 'youtube' }] as const) {
      const result = await repo.getRankings({ ...query, ...patch })
      expect(result).toMatchObject({ entries: [], unavailable: expect.any(String) })
    }
  })
})

describe('수집 검색어', () => {
  it('다른 표기를 함께 찾고 네이버의 그룹당 20개 제한을 지킨다', () => {
    expect(keywordsOf('돈카츠')).toEqual(['돈카츠', '돈까스', '돈가스'])
    expect(MENUS.every((menu) => keywordsOf(menu.name).length <= 20)).toBe(true)
    const names = new Set(MENUS.map((menu) => menu.name))
    expect(Object.keys(KEYWORD_ALIASES).filter((name) => !names.has(name))).toEqual([])
  })
})
