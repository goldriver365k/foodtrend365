import { demoRepository } from './demo/demo-repository'
import { createHttpRepository } from './http-repository'
import type { TrendRepository } from './types'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL

export const repository: TrendRepository = apiBaseUrl
  ? createHttpRepository(apiBaseUrl)
  : demoRepository
