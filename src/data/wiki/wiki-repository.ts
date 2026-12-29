import { createIndexRepository } from '../index-repository'
import type { TrendRepository } from '../types'
import type { WikiMarket, WikiSnapshot } from './collect'

const NOTES: Record<WikiMarket, string> = {
  overseas: '영어·일본어·프랑스어 위키백과 문서 조회수 합',
  us: '영어 위키백과 문서 조회수(미국 외 영어권 포함)',
  jp: '일본어 위키백과 문서 조회수',
  fr: '프랑스어 위키백과 문서 조회수(프랑스 외 프랑스어권 포함)',
}

/** scripts/collect-wiki.ts 가 만든 파일을 읽는 해외 저장소 */
export function createWikiRepository(url: string, fetcher?: typeof fetch): TrendRepository {
  return createIndexRepository<WikiSnapshot>(
    {
      url,
      unsupported: ({ country, platform }) =>
        country === 'cn'
          ? '중국은 위키백과 접속이 차단되어 있어 이 자료를 쓰지 않습니다.'
          : country === 'kr' || platform !== 'all'
            ? '이 출처의 데이터는 아직 수집하지 않습니다.'
            : null,
      select: (file, { country }) => file?.markets?.[country as WikiMarket],
      note: ({ country }, endDate) => `${NOTES[country as WikiMarket]} · ${endDate}까지`,
    },
    fetcher,
  )
}
