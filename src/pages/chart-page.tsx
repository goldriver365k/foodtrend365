import { Link, useLocation } from 'react-router'
import { DemoBadge } from '@/components/demo-badge'
import { FilterBar } from '@/components/ranking/filter-bar'
import { RankingTable } from '@/components/ranking/ranking-table'
import { StateMessage } from '@/components/state-message'
import { CHART_DESCRIPTIONS, CHART_LABELS, COUNTRY_LABELS, PERIOD_LABELS } from '@/data/labels'
import { repository } from '@/data/repository'
import { CHARTS, PERIODS, type Chart } from '@/data/types'
import { useAsync } from '@/hooks/use-async'
import { useFilters } from '@/hooks/use-filters'
import { cn } from '@/lib/utils'

const HEADINGS: Record<string, string> = { '/sns': 'SNS ', '/global': '해외 ' }

/** 인기차트·급상승 메뉴는 경로로, 그 밖의 메뉴는 chart 값으로 차트를 바꾼다. */
function useChartLink() {
  const { pathname, search } = useLocation()
  return (chart: Chart) => {
    const params = new URLSearchParams(search)
    params.delete('chart')
    const main = pathname === '/' || pathname === '/rising'
    const path = main ? (chart === 'hot' ? '/rising' : '/') : pathname
    if (chart !== 'top' && !(main && chart === 'hot')) params.set('chart', chart)
    return { pathname: path, search: params.toString() }
  }
}

export function ChartPage() {
  const { pathname } = useLocation()
  const { query, setFilter } = useFilters()
  const chartLink = useChartLink()
  const { state, retry } = useAsync(JSON.stringify(query), (signal) =>
    repository.getRankings(query, signal),
  )
  const title = `${HEADINGS[pathname] ?? ''}FOOD ${CHART_LABELS[query.chart]}`

  return (
    <>
      <title>{`${title} · FOODTREND365`}</title>
      <div className="flex flex-wrap items-center justify-between gap-x-6 border-b">
        <nav aria-label="차트 종류" className="flex gap-1">
          {CHARTS.map((chart) => (
            <Link
              key={chart}
              to={chartLink(chart)}
              aria-current={query.chart === chart ? 'page' : undefined}
              className={cn(
                'my-2 rounded-full px-3 py-1.5 text-sm font-bold',
                query.chart === chart
                  ? 'bg-brand-solid text-white'
                  : 'text-muted-foreground hover:bg-brand-soft hover:text-brand-text',
              )}
            >
              {CHART_LABELS[chart]}
            </Link>
          ))}
        </nav>
        <div role="group" aria-label="기간" className="flex gap-1 py-2">
          {PERIODS.map((period) => (
            <button
              key={period}
              type="button"
              aria-pressed={query.period === period}
              onClick={() => setFilter('period', period === 'day' ? '' : period)}
              className={cn(
                'rounded-md px-3 py-1 text-sm',
                query.period === period
                  ? 'bg-brand-soft font-bold text-brand-text'
                  : 'text-muted-foreground',
              )}
            >
              {PERIOD_LABELS[period]}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-8">
        <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">{title}</h1>
        {state.status === 'success' && state.data.origin === 'demo' && <DemoBadge />}
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        {COUNTRY_LABELS[query.country]} · {CHART_DESCRIPTIONS[query.chart]}
      </p>

      {state.status === 'success' && state.data.note && (
        <p className="mt-1 text-xs text-muted-foreground">{state.data.note}</p>
      )}

      <FilterBar />

      {state.status === 'loading' && <StateMessage title="순위를 불러오는 중입니다" />}
      {state.status === 'error' && (
        <StateMessage
          title="순위를 불러오지 못했습니다"
          description="데이터 연결에 실패했습니다. 잠시 후 다시 시도해 주세요."
          onRetry={retry}
        />
      )}
      {state.status === 'success' &&
        (state.data.unavailable ? (
          <StateMessage title="데이터 없음" description={state.data.unavailable} />
        ) : state.data.entries.length === 0 ? (
          <StateMessage title="조건에 맞는 메뉴가 없습니다" description="검색어나 필터를 바꿔 보세요." />
        ) : (
          <RankingTable entries={state.data.entries} caption={title} />
        ))}
    </>
  )
}
