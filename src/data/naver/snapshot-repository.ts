import { createIndexRepository } from '../index-repository'
import type { TrendRepository } from '../types'
import type { IndexSnapshot } from './snapshot'

/** scripts/collect-naver.ts 가 만든 파일을 읽는 국내 저장소 */
export function createNaverRepository(url: string, fetcher?: typeof fetch): TrendRepository {
  return createIndexRepository<IndexSnapshot>(
    {
      url,
      source: 'naver',
      unsupported: ({ country, platform }) =>
        country !== 'kr'
          ? '해외 데이터는 아직 수집하지 않습니다.'
          : platform !== 'all' && platform !== 'naver'
            ? '이 출처의 데이터는 아직 수집하지 않습니다.'
            : null,
      select: (file) => file,
      note: (_, endDate) => `네이버 검색량 기준 · ${endDate}까지`,
    },
    fetcher,
  )
}
