import { ChevronRight } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { NAV_ITEMS } from '@/components/layout/nav-items'
import { StateMessage } from '@/components/state-message'
import { Button } from '@/components/ui/button'

/** 아직 데이터가 없는 메뉴. 가짜 내용을 채우지 않고 준비 중임을 알린다. */
export function ComingSoonPage() {
  const { pathname } = useLocation()
  const title =
    pathname === '/login'
      ? '로그인'
      : NAV_ITEMS.find((item) => item.to === pathname)?.label ?? '서비스'
  return (
    <>
      <title>{`${title} · FOODTREND365`}</title>
      <StateMessage title={`${title} 준비 중`} description="데이터 수집 시스템과 함께 제공할 예정입니다.">
        <Button variant="outline" asChild>
          <Link to="/">인기차트 보기</Link>
        </Button>
      </StateMessage>
    </>
  )
}

export function ChartsPage() {
  return (
    <>
      <title>전체 메뉴 · FOODTREND365</title>
      <h1 className="pt-8 pb-4 text-2xl font-extrabold tracking-tight">차트 · 전체 메뉴</h1>
      <ul className="border-t">
        {NAV_ITEMS.map((item) => (
          <li key={item.to} className="border-b">
            <Link to={item.to} className="flex items-center justify-between py-4 font-semibold">
              {item.label}
              <ChevronRight className="size-5 text-muted-foreground" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}

export function NotFoundPage() {
  return (
    <StateMessage title="페이지를 찾을 수 없습니다">
      <Button variant="outline" asChild>
        <Link to="/">홈으로</Link>
      </Button>
    </StateMessage>
  )
}
