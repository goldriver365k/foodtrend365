import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { StateMessage } from '@/components/state-message'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { baseUnit, ingredientCost } from '@/data/lab/cost'
import type { PriceSnapshot } from '@/data/prices/types'
import { useAsync } from '@/hooks/use-async'

async function load(url: string, signal: AbortSignal) {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`가격 파일 오류 ${response.status}`)
  const snapshot = (await response.json()) as PriceSnapshot
  if (!snapshot?.items?.length) throw new Error('가격 파일에 자료가 없습니다.')
  return snapshot
}

const won = (value: number) => `${Math.round(value).toLocaleString('ko-KR')}원`

interface Row {
  key: number
  itemId: string
  quantity: string
}

function Form({ snapshot }: { snapshot: PriceSnapshot }) {
  const [rows, setRows] = useState<Row[]>([{ key: 1, itemId: '', quantity: '' }])
  const [price, setPrice] = useState('')
  const items = snapshot.items.filter((item) => baseUnit(item.unit))
  const find = (id: string) => items.find((item) => item.id === id)
  const costOf = (row: Row) => {
    const item = find(row.itemId)
    return item && row.quantity ? ingredientCost(item, Number(row.quantity)) : null
  }
  const total = rows.reduce((sum, row) => sum + (costOf(row) ?? 0), 0)
  const update = (key: number, change: Partial<Row>) =>
    setRows(rows.map((row) => (row.key === key ? { ...row, ...change } : row)))

  return (
    <>
      <ul className="border-t">
        {rows.map((row, i) => {
          const item = find(row.itemId)
          const cost = costOf(row)
          return (
            <li key={row.key} className="flex flex-wrap items-center gap-2 border-b py-3">
              <select
                aria-label={`재료 ${i + 1}`}
                className="h-9 min-w-0 flex-1 basis-44 rounded-lg border border-input bg-transparent px-2 text-sm"
                value={row.itemId}
                onChange={(event) => update(row.key, { itemId: event.target.value, quantity: '' })}
              >
                <option value="">재료 선택</option>
                {items.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name} ({option.detail}) · {option.unit} {won(option.price)}
                  </option>
                ))}
              </select>
              <Input
                type="number"
                min="0"
                inputMode="decimal"
                aria-label={`사용량 ${i + 1}`}
                placeholder="사용량"
                className="w-24"
                value={row.quantity}
                onChange={(event) => update(row.key, { quantity: event.target.value })}
              />
              <span className="w-10 text-sm text-muted-foreground">{item ? baseUnit(item.unit)!.label : ''}</span>
              <span className="ml-auto w-24 text-right font-bold tabular-nums">{cost === null ? '-' : won(cost)}</span>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`재료 ${i + 1} 삭제`}
                disabled={rows.length === 1}
                onClick={() => setRows(rows.filter((other) => other.key !== row.key))}
              >
                <Trash2 />
              </Button>
            </li>
          )
        })}
      </ul>
      <Button
        variant="outline"
        className="mt-3"
        onClick={() => setRows([...rows, { key: Math.max(...rows.map((r) => r.key)) + 1, itemId: '', quantity: '' }])}
      >
        재료 추가
      </Button>

      <dl className="mt-6 grid grid-cols-[1fr_auto] items-center gap-y-3 border-t pt-4">
        <dt className="font-semibold">재료비 합계</dt>
        <dd className="text-right text-xl font-extrabold tabular-nums">{won(total)}</dd>
        <dt>
          <label htmlFor="sale-price">판매가</label>
        </dt>
        <dd>
          <Input id="sale-price" type="number" min="0" inputMode="numeric" className="w-32 text-right" value={price} onChange={(e) => setPrice(e.target.value)} />
        </dd>
        <dt>원가율</dt>
        <dd className="text-right font-bold tabular-nums">
          {Number(price) > 0 && total > 0 ? `${((total / Number(price)) * 100).toFixed(1)}%` : '-'}
        </dd>
      </dl>
      <p className="mt-3 text-xs text-muted-foreground">
        {snapshot.region} {snapshot.market} 평균가 기준이며 실제 매입가와 다를 수 있습니다. 손질 손실, 인건비, 임대료는 빠져 있습니다.
        자료: 한국농수산식품유통공사(공공데이터포털)
      </p>
    </>
  )
}

export function CostCalculator({ url }: { url: string }) {
  const { state, retry } = useAsync(url, (signal) => load(url, signal))
  if (state.status === 'loading') return <StateMessage title="불러오는 중입니다" />
  if (state.status === 'error') return <StateMessage title="가격을 불러오지 못했습니다" onRetry={retry} />
  return <Form snapshot={state.data} />
}
