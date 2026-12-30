import { CostCalculator } from '@/components/lab/calculator'
import { MenuCompare } from '@/components/lab/compare'
import { StateMessage } from '@/components/state-message'

const wikiUrl = import.meta.env.VITE_WIKI_SNAPSHOT_URL
const pricesUrl = import.meta.env.VITE_PRICES_SNAPSHOT_URL

const missing = <StateMessage title="데이터 없음" description="아직 연결된 자료가 없습니다." />

export default function LabPage() {
  return (
    <>
      <title>메뉴 연구소 · FOODTREND365</title>
      <h1 className="pt-8 text-2xl font-extrabold tracking-tight md:text-3xl">메뉴 연구소</h1>

      <section aria-labelledby="compare" className="pt-6">
        <h2 id="compare" className="pb-3 text-lg font-bold">해외 관심도 비교</h2>
        {wikiUrl ? <MenuCompare url={wikiUrl} /> : missing}
      </section>

      <section aria-labelledby="cost" className="pt-12">
        <h2 id="cost" className="pb-3 text-lg font-bold">원가 계산기</h2>
        {pricesUrl ? <CostCalculator url={pricesUrl} /> : missing}
      </section>
    </>
  )
}
