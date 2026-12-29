import { ArrowDown, ArrowUp, Minus } from 'lucide-react'
import { useState } from 'react'
import { StateMessage } from '@/components/state-message'
import { Input } from '@/components/ui/input'
import type { PriceSnapshot } from '@/data/prices/types'
import { useAsync } from '@/hooks/use-async'
import { cn } from '@/lib/utils'

const snapshotUrl = import.meta.env.VITE_PRICES_SNAPSHOT_URL

async function loadPrices(url: string, signal: AbortSignal) {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`가격 파일 오류 ${response.status}`)
  const snapshot = (await response.json()) as PriceSnapshot
  if (!snapshot?.items?.length) throw new Error('가격 파일에 자료가 없습니다.')
  return snapshot
}

/** 비교 가격 대비 등락률. 오르면 빨강, 내리면 파랑 */
function Change({ price, base }: { price: number; base: number | null }) {
  if (base === null) return <span className="text-muted-foreground">-</span>
  const percent = Math.round(((price - base) / base) * 1000) / 10
  if (percent === 0) {
    return (
      <>
        <Minus className="inline size-3 text-muted-foreground" aria-hidden />
        <span className="sr-only">변동 없음</span>
      </>
    )
  }
  const Icon = percent > 0 ? ArrowUp : ArrowDown
  return (
    <span className={cn('whitespace-nowrap font-semibold', percent > 0 ? 'text-rank-up' : 'text-rank-down')}>
      <Icon className="inline size-3" aria-hidden />
      {Math.abs(percent).toFixed(1)}%<span className="sr-only">{percent > 0 ? ' 상승' : ' 하락'}</span>
    </span>
  )
}

function PriceTable({ snapshot }: { snapshot: PriceSnapshot }) {
  const [category, setCategory] = useState('')
  const [keyword, setKeyword] = useState('')
  const categories = [...new Set(snapshot.items.map((item) => item.category))]
  const items = snapshot.items.filter(
    (item) => (!category || item.category === category) && item.name.includes(keyword.trim()),
  )

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 py-4">
        <div role="group" aria-label="부류" className="flex max-w-full gap-1 overflow-x-auto">
          {['', ...categories].map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={category === value}
              onClick={() => setCategory(value)}
              className={cn(
                'rounded-full px-3 py-1 text-sm whitespace-nowrap',
                category === value ? 'bg-brand-soft font-bold text-brand-text' : 'text-muted-foreground',
              )}
            >
              {value || '전체'}
            </button>
          ))}
        </div>
        <Input
          type="search"
          aria-label="식재료 검색"
          placeholder="식재료 검색"
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          className="ml-auto w-full sm:w-48"
        />
      </div>

      {items.length === 0 ? (
        <StateMessage title="조건에 맞는 식재료가 없습니다" />
      ) : (
        <table className="w-full border-t text-sm">
          <thead className="text-muted-foreground">
            <tr className="border-b">
              <th className="py-2 text-left font-medium">품목</th>
              <th className="py-2 text-right font-medium">평균가</th>
              <th className="hidden py-2 text-right font-medium sm:table-cell">직전 조사 대비</th>
              <th className="py-2 text-right font-medium">1주 전 대비</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {items.map((item) => (
              <tr key={item.id} className="border-b">
                <td className="py-3 pr-2">
                  <span className="font-semibold">{item.name}</span>
                  <span className="block text-xs text-muted-foreground">
                    {item.detail} · {item.unit} · {item.date.slice(5).replace('-', '.')} 조사
                  </span>
                </td>
                <td className="py-3 text-right font-bold whitespace-nowrap">
                  {item.price.toLocaleString('ko-KR')}원
                </td>
                <td className="hidden py-3 text-right sm:table-cell">
                  <Change price={item.price} base={item.previous} />
                </td>
                <td className="py-3 pl-2 text-right">
                  <Change price={item.price} base={item.weekAgo} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}

function LoadedPrices({ url }: { url: string }) {
  const { state, retry } = useAsync(url, (signal) => loadPrices(url, signal))
  if (state.status === 'loading') return <StateMessage title="불러오는 중입니다" />
  if (state.status === 'error') return <StateMessage title="가격을 불러오지 못했습니다" onRetry={retry} />
  return <PriceTable snapshot={state.data} />
}

export default function IngredientsPage() {
  return (
    <>
      <title>식재료 · FOODTREND365</title>
      <h1 className="pt-8 text-2xl font-extrabold tracking-tight md:text-3xl">식재료 가격</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        서울 소매 평균가 · 자료: 한국농수산식품유통공사(공공데이터포털)
      </p>
      {/* 가격은 예시 값을 만들지 않는다. 수집 파일이 없으면 없다고 알린다. */}
      {snapshotUrl ? (
        <LoadedPrices url={snapshotUrl} />
      ) : (
        <StateMessage title="데이터 없음" description="아직 연결된 가격 자료가 없습니다." />
      )}
    </>
  )
}
