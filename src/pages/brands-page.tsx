import { useState } from 'react'
import { SnapshotView } from '@/components/snapshot-view'
import { StateMessage } from '@/components/state-message'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { BrandSnapshot } from '@/data/brands/types'
import { cn } from '@/lib/utils'

const PAGE = 50

function Brands({ snapshot }: { snapshot: BrandSnapshot }) {
  const [industry, setIndustry] = useState('')
  const [keyword, setKeyword] = useState('')
  const [limit, setLimit] = useState(PAGE)
  const industries = [...new Set(snapshot.brands.map((brand) => brand.industry))].sort((a, b) => a.localeCompare(b, 'ko'))
  const needle = keyword.replace(/\s+/g, '').toLowerCase()
  const found = snapshot.brands.filter(
    (brand) =>
      (!industry || brand.industry === industry) &&
      `${brand.name}${brand.product}`.replace(/\s+/g, '').toLowerCase().includes(needle),
  )

  return (
    <>
      {snapshot.sizes.length > 0 && (
        <section aria-labelledby="sizes" className="pt-6">
          <h2 id="sizes" className="pb-2 text-lg font-bold">가맹점 규모별 브랜드 수</h2>
          <ul className="border-t text-sm">
            {snapshot.sizes.map((size) => (
              <li key={size.label} className="flex justify-between border-b py-2">
                <span>{size.label}</span>
                <span className="font-semibold tabular-nums">
                  {size.brands.toLocaleString('ko-KR')}개
                  {Number.isFinite(size.percent) && <span className="ml-2 text-muted-foreground">{size.percent}%</span>}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <h2 className="pt-10 pb-2 text-lg font-bold">외식 브랜드 {found.length.toLocaleString('ko-KR')}개</h2>
      <div className="flex flex-wrap gap-2 pb-3">
        <select
          aria-label="업종"
          className="h-8 rounded-lg border border-input bg-transparent px-2 text-sm"
          value={industry}
          onChange={(event) => { setIndustry(event.target.value); setLimit(PAGE) }}
        >
          <option value="">전체 업종</option>
          {industries.map((value) => <option key={value}>{value}</option>)}
        </select>
        <Input
          type="search"
          aria-label="브랜드 검색"
          placeholder="브랜드, 상품 검색"
          className="w-full sm:ml-auto sm:w-56"
          value={keyword}
          onChange={(event) => { setKeyword(event.target.value); setLimit(PAGE) }}
        />
      </div>
      {found.length === 0 ? (
        <StateMessage title="조건에 맞는 브랜드가 없습니다" />
      ) : (
        <ul className="border-t">
          {found.slice(0, limit).map((brand, i) => (
            <li key={`${brand.name}-${i}`} className="border-b py-3">
              <span className="font-semibold">{brand.name}</span>
              <span className={cn('block text-xs break-all text-muted-foreground')}>
                {[brand.industry, brand.product, brand.since && `${brand.since}년 가맹 시작`].filter(Boolean).join(' · ')}
              </span>
            </li>
          ))}
        </ul>
      )}
      {found.length > limit && (
        <Button variant="outline" className="mt-3 w-full" onClick={() => setLimit(limit + PAGE)}>더 보기</Button>
      )}
      <p className="mt-3 text-xs text-muted-foreground">
        가나다순이며 인기 순위가 아닙니다. 자료: 공정거래위원회 가맹정보({snapshot.year}년 기준, 공공데이터포털)
      </p>
    </>
  )
}

export default function BrandsPage() {
  return (
    <>
      <title>브랜드 · FOODTREND365</title>
      <h1 className="pt-8 text-2xl font-extrabold tracking-tight md:text-3xl">외식 브랜드</h1>
      <SnapshotView<BrandSnapshot> url={import.meta.env.VITE_BRANDS_SNAPSHOT_URL} isValid={(data) => data?.brands?.length > 0}>
        {(data) => <Brands snapshot={data} />}
      </SnapshotView>
    </>
  )
}
