import type { MenuDetail, RankingResult, TrendRepository, TrendScope, Menu } from './types'

/*
 * 실제 API 어댑터. 서버 규격(README 참고):
 *   GET {base}/rankings?chart&period&country&platform&category&search -> { entries }
 *   GET {base}/menus/:id?period&country&platform                      -> MenuDetail (없으면 404)
 *   GET {base}/menus?ids=a,b                                          -> { menus }
 * 실패하면 오류를 그대로 던진다. 예시 데이터로 대체하지 않는다.
 */
export function createHttpRepository(
  baseUrl: string,
  fetcher: typeof fetch = (input, init) => fetch(input, init),
): TrendRepository {
  const base = baseUrl.replace(/\/+$/, '')

  async function request(path: string, params: object, signal?: AbortSignal) {
    const query = new URLSearchParams(params as Record<string, string>)
    return fetcher(`${base}${path}?${query}`, { signal, headers: { Accept: 'application/json' } })
  }

  async function read(response: Response): Promise<unknown> {
    if (!response.ok) throw new Error(`API 오류 (${response.status})`)
    return response.json()
  }

  function assertShape(ok: boolean): asserts ok {
    if (!ok) throw new Error('API 응답 형식이 올바르지 않습니다.')
  }

  return {
    async getRankings(query, signal) {
      const body = (await read(await request('/rankings', query, signal))) as RankingResult
      assertShape(Array.isArray(body?.entries))
      return { origin: 'live', entries: body.entries }
    },
    async getMenuDetail(id, scope: TrendScope, signal) {
      const response = await request(`/menus/${encodeURIComponent(id)}`, scope, signal)
      if (response.status === 404) return null
      const body = (await read(response)) as MenuDetail
      assertShape(Boolean(body?.menu) && Array.isArray(body.history) && Array.isArray(body.bySource))
      return { ...body, origin: 'live' }
    },
    async getMenus(ids, signal) {
      const body = (await read(await request('/menus', { ids: ids.join(',') }, signal))) as {
        menus: Menu[]
      }
      assertShape(Array.isArray(body?.menus))
      return { origin: 'live', menus: body.menus }
    },
  }
}
