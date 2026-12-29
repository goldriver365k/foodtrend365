import { demoRepository } from './demo/demo-repository'
import { createHttpRepository } from './http-repository'
import { createNaverRepository } from './naver/snapshot-repository'
import type { TrendRepository } from './types'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL

const snapshotUrl = import.meta.env.VITE_NAVER_SNAPSHOT_URL

/** 우선순위: 실제 API > 네이버 수집 파일 > DEMO. 앞의 것이 실패해도 다음 것으로 넘어가지 않는다. */
export const repository: TrendRepository = apiBaseUrl
  ? createHttpRepository(apiBaseUrl)
  : snapshotUrl
    ? createNaverRepository(snapshotUrl)
    : demoRepository
