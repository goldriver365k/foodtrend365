import { demoRepository } from './demo/demo-repository'
import { createHttpRepository } from './http-repository'
import { createNaverRepository } from './naver/snapshot-repository'
import type { TrendRepository } from './types'
import { createWikiRepository } from './wiki/wiki-repository'
import { splitByCountry } from './split-repository'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL

const snapshotUrl = import.meta.env.VITE_NAVER_SNAPSHOT_URL

const wikiUrl = import.meta.env.VITE_WIKI_SNAPSHOT_URL

/**
 * 우선순위: 실제 API > 수집 파일 > DEMO. 앞의 것이 실패해도 다음 것으로 넘어가지 않는다.
 * 위키백과 파일이 있으면 해외 조건만 그 파일로 보여준다.
 */
const domestic = snapshotUrl ? createNaverRepository(snapshotUrl) : demoRepository

export const repository: TrendRepository = apiBaseUrl
  ? createHttpRepository(apiBaseUrl)
  : wikiUrl
    ? splitByCountry(domestic, createWikiRepository(wikiUrl))
    : domestic
