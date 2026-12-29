import { ArrowLeft } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router'
import { Bar, BarChart, CartesianGrid, LabelList, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CHART_PATHS } from '@/components/layout/nav-items'
import { DemoBadge } from '@/components/demo-badge'
import { CategoryBadge } from '@/components/ranking/category-badge'
import { FavoriteButton } from '@/components/ranking/favorite-button'
import { FoodImage } from '@/components/ranking/food-image'
import { RankChange } from '@/components/ranking/rank-change'
import { StateMessage } from '@/components/state-message'
import { COUNTRY_LABELS, PERIOD_LABELS, PLATFORM_LABELS } from '@/data/labels'
import { repository } from '@/data/repository'
import type { MenuDetail } from '@/data/types'
import { useAsync } from '@/hooks/use-async'
import { useFilters } from '@/hooks/use-filters'

const AXIS = { fill: 'var(--text-sub)', fontSize: 12 }
const TOOLTIP = {
  contentStyle: { background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 8 },
  itemStyle: { color: 'var(--text)' },
  formatter: (value: unknown) => [Number(value).toFixed(1), '트렌드 지수'] as [string, string],
}

function DataTable({ caption, rows }: { caption: string; rows: [string, number][] }) {
  return (
    <table className="sr-only">
      <caption>{caption}</caption>
      <tbody>
        {rows.map(([label, value]) => (
          <tr key={label}>
            <th scope="row">{label}</th>
            <td>{value.toFixed(1)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Charts({ detail }: { detail: MenuDetail }) {
  const bySource = detail.bySource.map((item) => ({ ...item, label: PLATFORM_LABELS[item.source] }))
  return (
    <div className="grid gap-10 md:grid-cols-2">
      <section>
        <h2 className="mb-3 font-bold">트렌드 지수 추이</h2>
        <div className="h-64" aria-hidden>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={detail.history} margin={{ top: 8, right: 12, bottom: 0, left: -24 }}>
              <CartesianGrid vertical={false} stroke="var(--line)" />
              <XAxis dataKey="label" tick={AXIS} tickLine={false} stroke="var(--line-strong)" minTickGap={16} />
              <YAxis domain={[0, 100]} tick={AXIS} tickLine={false} axisLine={false} />
              <Tooltip {...TOOLTIP} />
              <Line dataKey="trendIndex" stroke="var(--brand)" strokeWidth={2} dot={false} activeDot={{ r: 5 }} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <DataTable caption="트렌드 지수 추이" rows={detail.history.map((h) => [h.label, h.trendIndex])} />
      </section>
      {bySource.length > 0 && (
        <section>
          <h2 className="mb-3 font-bold">데이터 출처별 지수</h2>
          <div className="h-64" aria-hidden>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bySource} layout="vertical" margin={{ top: 0, right: 40, bottom: 0, left: 0 }}>
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis type="category" dataKey="label" width={76} tick={AXIS} tickLine={false} stroke="var(--line-strong)" />
                <Tooltip {...TOOLTIP} cursor={{ fill: 'var(--surface-hover)' }} />
                <Bar dataKey="trendIndex" fill="var(--brand)" barSize={18} radius={[0, 4, 4, 0]} isAnimationActive={false}>
                  <LabelList dataKey="trendIndex" position="right" fill="var(--text)" fontSize={12} formatter={(v: unknown) => Number(v).toFixed(1)} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <DataTable caption="데이터 출처별 지수" rows={bySource.map((s) => [s.label, s.trendIndex])} />
        </section>
      )}
    </div>
  )
}

export default function MenuDetailPage() {
  const { id = '' } = useParams()
  const { search } = useLocation()
  const { query } = useFilters()
  const scope = { period: query.period, country: query.country, platform: query.platform }
  const { state, retry } = useAsync(JSON.stringify([id, scope]), (signal) =>
    repository.getMenuDetail(id, scope, signal),
  )

  const params = new URLSearchParams(search)
  const from = params.get('from') ?? '/'
  params.delete('from')
  const back = (
    <Link to={{ pathname: CHART_PATHS.includes(from) ? from : '/', search: params.toString() }} className="inline-flex items-center gap-1 py-4 text-sm text-muted-foreground hover:text-foreground">
      <ArrowLeft className="size-4" /> 차트로 돌아가기
    </Link>
  )

  if (state.status === 'loading') return <StateMessage title="메뉴 정보를 불러오는 중입니다" />
  if (state.status === 'error') {
    return <StateMessage title="메뉴 정보를 불러오지 못했습니다" onRetry={retry} />
  }
  const detail = state.data
  if (!detail) return <StateMessage title="존재하지 않는 메뉴입니다">{back}</StateMessage>

  const { menu } = detail
  return (
    <>
      <title>{`${menu.name} · FOODTREND365`}</title>
      {back}
      <div className="flex items-start gap-4 sm:gap-6">
        <FoodImage menu={menu} className="size-28 sm:size-44" />
        <div className="min-w-0 flex-1">
          {detail.origin === 'demo' && <DemoBadge />}
          <div className="mt-1 flex items-center gap-2">
            <h1 className="min-w-0 text-2xl font-extrabold tracking-tight sm:text-3xl">{menu.name}</h1>
            <FavoriteButton menu={menu} />
          </div>
          <p className="flex items-center gap-2 text-muted-foreground">
            <CategoryBadge category={menu.category} /> {menu.subcategory}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {PERIOD_LABELS[scope.period]} · {COUNTRY_LABELS[scope.country]} · {PLATFORM_LABELS[scope.platform]}
          </p>
        </div>
      </div>
      <dl className="my-8 grid grid-cols-2 rounded-xl bg-brand-tint py-4 text-center">
        <div>
          <dt className="text-sm text-muted-foreground">전체 메뉴 중 순위</dt>
          <dd className="mt-1 flex items-center justify-center gap-2 text-2xl font-bold tabular-nums">
            {detail.rank}위 <RankChange rank={detail.rank} previousRank={detail.previousRank} />
          </dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">트렌드 지수</dt>
          <dd className="mt-1 text-2xl font-bold tabular-nums">{detail.trendIndex.toFixed(1)}</dd>
        </div>
      </dl>
      <Charts detail={detail} />
    </>
  )
}
