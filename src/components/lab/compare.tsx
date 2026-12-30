import { useState } from 'react'
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { StateMessage } from '@/components/state-message'
import { COUNTRY_LABELS, PERIOD_LABELS } from '@/data/labels'
import { MENUS } from '@/data/menus'
import { indexer } from '@/data/naver/snapshot'
import { PERIODS, type Period } from '@/data/types'
import type { WikiMarket, WikiSnapshot } from '@/data/wiki/collect'
import { useAsync } from '@/hooks/use-async'
import { cn } from '@/lib/utils'

const COLORS = ['var(--series-1)', 'var(--series-2)', 'var(--series-3)']
const MARKETS: WikiMarket[] = ['overseas', 'us', 'jp', 'fr']
const UNITS: Record<Period, string> = { day: '일', week: '주', month: '개월', year: '년' }
const SELECT = 'h-9 w-full rounded-lg border border-input bg-transparent px-2 text-sm'

async function load(url: string, signal: AbortSignal) {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`수집 데이터 오류 ${response.status}`)
  const snapshot = (await response.json()) as WikiSnapshot
  if (!snapshot?.markets?.overseas) throw new Error('수집 데이터 형식이 올바르지 않습니다.')
  return snapshot
}

function Chart({ snapshot }: { snapshot: WikiSnapshot }) {
  const [market, setMarket] = useState<WikiMarket>('overseas')
  const [period, setPeriod] = useState<Period>('month')
  const [picked, setPicked] = useState(['', '', ''])

  const { index, periods, has, endDate } = indexer(snapshot.markets[market], period)
  const options = MENUS.filter((menu) => has(menu.id))
  // 아직 고르지 않았으면 지수가 높은 메뉴 두 개를 보여준다.
  const top = [...options].sort((a, b) => index(b.id, 0) - index(a.id, 0))
  const ids = picked.every((id) => !id) ? [top[0]?.id ?? '', top[1]?.id ?? '', ''] : picked
  // 색은 순서가 아니라 선택 칸을 따라간다.
  const series = ids.flatMap((id, slot) => {
    const menu = options.find((item) => item.id === id)
    return menu ? [{ id, name: menu.name, color: COLORS[slot] }] : []
  })
  const offsets = Array.from({ length: periods }, (_, i) => periods - 1 - i)
  const data = offsets.map((offset) => ({
    label: offset === 0 ? '최근' : `${offset}${UNITS[period]} 전`,
    ...Object.fromEntries(series.map((s) => [s.id, index(s.id, offset)])),
  }))

  return (
    <>
      <div className="grid gap-2 sm:grid-cols-3">
        {ids.map((id, slot) => (
          <label key={slot} className="flex items-center gap-2 text-sm">
            <span className="size-3 shrink-0 rounded-full" style={{ background: COLORS[slot] }} aria-hidden />
            <span className="sr-only">비교 메뉴 {slot + 1}</span>
            <select
              className={SELECT}
              value={options.some((menu) => menu.id === id) ? id : ''}
              onChange={(event) => setPicked(ids.map((value, i) => (i === slot ? event.target.value : value)))}
            >
              <option value="">선택 안 함</option>
              {options.map((menu) => (
                <option key={menu.id} value={menu.id} disabled={ids.includes(menu.id) && menu.id !== id}>
                  {menu.name}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 py-3">
        <select aria-label="국가" className={cn(SELECT, 'w-32')} value={market} onChange={(e) => setMarket(e.target.value as WikiMarket)}>
          {MARKETS.map((value) => (
            <option key={value} value={value}>{COUNTRY_LABELS[value]}</option>
          ))}
        </select>
        <div role="group" aria-label="기간" className="flex gap-1">
          {PERIODS.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={period === value}
              onClick={() => setPeriod(value)}
              className={cn('rounded-md px-3 py-1 text-sm', period === value ? 'bg-brand-soft font-bold text-brand-text' : 'text-muted-foreground')}
            >
              {PERIOD_LABELS[value]}
            </button>
          ))}
        </div>
      </div>

      {series.length === 0 ? (
        <StateMessage title="비교할 메뉴를 골라 주세요" />
      ) : (
        <>
          <div className="h-72" aria-hidden>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -24 }}>
                <CartesianGrid vertical={false} stroke="var(--line)" />
                <XAxis dataKey="label" tick={{ fill: 'var(--text-sub)', fontSize: 12 }} tickLine={false} stroke="var(--line-strong)" minTickGap={16} />
                <YAxis domain={[0, 'auto']} tick={{ fill: 'var(--text-sub)', fontSize: 12 }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 8 }}
                  itemStyle={{ color: 'var(--text)' }}
                />
                {series.length > 1 && <Legend formatter={(name) => <span style={{ color: 'var(--text)' }}>{name}</span>} />}
                {series.map((s) => (
                  <Line key={s.id} dataKey={s.id} name={s.name} stroke={s.color} strokeWidth={2} dot={false} activeDot={{ r: 5 }} isAnimationActive={false} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
          <table className="mt-3 w-full border-t text-sm tabular-nums">
            <thead className="text-muted-foreground">
              <tr className="border-b">
                <th className="py-2 text-left font-medium">메뉴</th>
                <th className="py-2 text-right font-medium">처음</th>
                <th className="py-2 text-right font-medium">최근</th>
              </tr>
            </thead>
            <tbody>
              {series.map((s) => (
                <tr key={s.id} className="border-b">
                  <th scope="row" className="py-2 text-left font-semibold">{s.name}</th>
                  <td className="py-2 text-right">{index(s.id, periods - 1).toFixed(1)}</td>
                  <td className="py-2 text-right font-bold">{index(s.id, 0).toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      <p className="mt-2 text-xs text-muted-foreground">
        위키백과 문서 조회수 기준 지수(언어별) · {endDate.slice(0, period === 'day' || period === 'week' ? 10 : 7)}까지
      </p>
    </>
  )
}

export function MenuCompare({ url }: { url: string }) {
  const { state, retry } = useAsync(url, (signal) => load(url, signal))
  if (state.status === 'loading') return <StateMessage title="불러오는 중입니다" />
  if (state.status === 'error') return <StateMessage title="조회수를 불러오지 못했습니다" onRetry={retry} />
  return <Chart snapshot={state.data} />
}
