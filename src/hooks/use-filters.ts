import { useLocation, useSearchParams } from 'react-router'
import {
  CATEGORIES,
  CHARTS,
  OVERSEAS_MARKETS,
  PERIODS,
  SOURCES,
  type CountryFilter,
  type PlatformFilter,
  type RankingQuery,
} from '@/data/types'

/** 메뉴(경로)마다 선택할 수 있는 값이 다르다. 첫 번째 값이 기본값이다. */
function optionsFor(pathname: string) {
  // 상세 페이지는 어느 차트에서 들어와도 같은 범위를 보여줘야 하므로 모든 값을 허용한다.
  const detail = pathname.startsWith('/menu/')
  // 국내 차트는 대한민국으로 고정하고, 해외 트렌드에서만 국가를 고른다.
  const overseas: CountryFilter[] = ['overseas', ...OVERSEAS_MARKETS]
  const countries: CountryFilter[] =
    pathname === '/global' ? overseas : ['kr', ...(detail ? overseas : [])]
  const platforms: PlatformFilter[] =
    pathname === '/sns'
      ? ['sns', 'instagram', 'youtube', 'tiktok']
      : ['all', ...SOURCES, ...(detail ? (['sns'] as const) : [])]
  return { countries, platforms }
}

function pick<T extends string>(value: string | null, options: readonly T[], fallback = options[0]) {
  return options.includes(value as T) ? (value as T) : fallback
}

export function useFilters() {
  const { pathname } = useLocation()
  const [params, setParams] = useSearchParams()
  const { countries, platforms } = optionsFor(pathname)

  const query: RankingQuery = {
    chart: pathname === '/rising' ? 'hot' : pick(params.get('chart'), CHARTS),
    period: pick(params.get('period'), PERIODS),
    country: pick(params.get('country'), countries),
    platform: pick(params.get('platform'), platforms),
    category: pick(params.get('category'), ['all', ...CATEGORIES] as const),
    search: params.get('q') ?? '',
  }

  function setFilter(name: 'period' | 'country' | 'platform' | 'category' | 'q', value: string) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value && value !== 'all') next.set(name, value)
        else next.delete(name)
        return next
      },
      { replace: true, preventScrollReset: true },
    )
  }

  return { query, countries, platforms, setFilter }
}
