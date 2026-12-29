import type { TrendRepository, TrendScope } from './types'

export function splitByCountry(domestic: TrendRepository, overseas: TrendRepository): TrendRepository {
  const pick = ({ country }: TrendScope) => (country === 'kr' ? domestic : overseas)
  return {
    getRankings: (query, signal) => pick(query).getRankings(query, signal),
    getMenuDetail: (id, scope, signal) => pick(scope).getMenuDetail(id, scope, signal),
    getMenus: (ids, signal) => domestic.getMenus(ids, signal),
  }
}
