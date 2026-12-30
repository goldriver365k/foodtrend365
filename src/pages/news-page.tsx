import { SnapshotView } from '@/components/snapshot-view'
import { StateMessage } from '@/components/state-message'
import type { NewsSnapshot } from '@/data/news/types'

export default function NewsPage() {
  return (
    <>
      <title>외식업 뉴스 · FOODTREND365</title>
      <h1 className="pt-8 text-2xl font-extrabold tracking-tight md:text-3xl">외식업 뉴스</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        외식·식품 관련 정부 정책뉴스 · 자료: 문화체육관광부 정책브리핑(korea.kr)
      </p>
      <SnapshotView<NewsSnapshot> url={import.meta.env.VITE_NEWS_SNAPSHOT_URL} isValid={(data) => Array.isArray(data?.items)}>
        {(data) =>
          data.items.length === 0 ? (
            <StateMessage title="최근 관련 뉴스가 없습니다" />
          ) : (
            <ul className="mt-4 border-t">
              {data.items.map((item) => (
                <li key={item.id} className="border-b">
                  <a href={item.url} target="_blank" rel="noreferrer" className="block py-3 hover:bg-brand-soft">
                    <span className="font-semibold">{item.title}</span>
                    <span className="block text-xs text-muted-foreground">
                      {item.date.replaceAll('-', '.')} · {item.ministry}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )
        }
      </SnapshotView>
    </>
  )
}
