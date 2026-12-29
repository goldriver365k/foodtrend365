import { describe, expect, it } from 'vitest'
import { MENUS } from '../menus'
import type { RankingQuery } from '../types'
import { collectWiki, viewRange } from './collect'
import { WIKI_TITLES } from './titles'
import { createWikiRepository } from './wiki-repository'

const now = new Date('2026-03-15T12:00:00Z')

/** 일본어 문서는 하루 10회, 영어는 30회, 프랑스어는 기록 없음 */
const api: typeof fetch = async (input) => {
  const url = String(input)
  if (url.includes('/fr.wikipedia/')) return new Response('', { status: 404 })
  const views = url.includes('/en.wikipedia/') ? 30 : 10
  const items = []
  const { start, end } = viewRange(now)
  for (let t = start.getTime(); t <= end.getTime(); t += 86_400_000) {
    items.push({ timestamp: `${new Date(t).toISOString().slice(0, 10).replaceAll('-', '')}00`, views })
  }
  return Response.json({ items })
}

const query: RankingQuery = {
  chart: 'top',
  period: 'day',
  country: 'jp',
  platform: 'all',
  category: 'all',
  search: '',
}

describe('위키백과 수집', () => {
  it('문서 제목은 메뉴 목록에 있는 이름만 쓴다', () => {
    const names = new Set(MENUS.map((menu) => menu.name))
    expect(Object.keys(WIKI_TITLES).filter((name) => !names.has(name))).toEqual([])
  })

  it('지수만 남기고, 문서가 없는 메뉴는 순위에서 뺀다', async () => {
    const snapshot = await collectWiki(MENUS, { fetcher: api, now, delay: 0 })
    expect(Object.keys(snapshot.markets).sort()).toEqual(['fr', 'jp', 'overseas', 'us'])
    expect(JSON.stringify(snapshot).length).toBeLessThan(200_000)
    expect(snapshot.markets.jp.periods.day.endDate).toBe('2026-03-13')

    const repository = createWikiRepository('/wiki.json', async () => Response.json(snapshot))
    const result = await repository.getRankings(query)
    expect(result.note).toContain('일본어 위키백과')
    const japanese = Object.values(WIKI_TITLES).filter((t) => t.ja).length
    expect(result.entries).toHaveLength(Math.min(100, japanese))
    expect(result.entries.map((e) => e.menu.name)).not.toContain('순댓국')

    const china = await repository.getRankings({ ...query, country: 'cn' })
    expect(china.unavailable).toContain('차단')
    expect(china.entries).toEqual([])
  })

  it('요청이 거절되면 다시 시도하고, 계속되면 실패한다', async () => {
    let calls = 0
    const busy: typeof fetch = async (input, init) =>
      ++calls === 1 ? new Response('', { status: 429 }) : api(input, init)
    await expect(collectWiki(MENUS.slice(0, 1), { fetcher: busy, now, delay: 0 })).resolves.toBeDefined()

    const down: typeof fetch = async () => new Response('', { status: 429 })
    await expect(collectWiki(MENUS.slice(0, 1), { fetcher: down, now, delay: 0 })).rejects.toThrow('429')
  })
})
