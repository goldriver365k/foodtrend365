import { Link } from 'react-router'
import { DemoBadge } from '@/components/demo-badge'
import { CategoryBadge } from '@/components/ranking/category-badge'
import { FavoriteButton } from '@/components/ranking/favorite-button'
import { FoodImage } from '@/components/ranking/food-image'
import { StateMessage } from '@/components/state-message'
import { repository } from '@/data/repository'
import { useAsync } from '@/hooks/use-async'
import { useFavorites } from '@/hooks/use-favorites'

export function MyPage() {
  const { ids } = useFavorites()
  const { state, retry } = useAsync(ids.join(','), async (signal) =>
    ids.length ? repository.getMenus(ids, signal) : null,
  )

  return (
    <>
      <title>MY · FOODTREND365</title>
      <div className="flex flex-wrap items-center gap-3 pt-8">
        <h1 className="text-2xl font-extrabold tracking-tight">관심 메뉴</h1>
        {state.status === 'success' && state.data?.origin === 'demo' && <DemoBadge />}
      </div>
      <p className="mt-1 mb-4 text-sm text-muted-foreground">관심 메뉴는 현재 이 브라우저에만 저장됩니다.</p>
      {ids.length === 0 ? (
        <StateMessage title="등록한 관심 메뉴가 없습니다" description="차트에서 하트를 눌러 추가하세요." />
      ) : state.status === 'error' ? (
        <StateMessage title="관심 메뉴를 불러오지 못했습니다" onRetry={retry} />
      ) : state.status === 'success' && state.data ? (
        <ul className="border-t">
          {state.data.menus.map((menu) => (
            <li key={menu.id} className="flex items-center gap-3 border-b py-2.5">
              <FoodImage menu={menu} className="size-14" />
              <Link to={`/menu/${menu.id}`} className="min-w-0 flex-1 hover:underline">
                <span className="block truncate font-semibold">{menu.name}</span>
                <span className="mt-0.5 flex items-center gap-2 text-sm text-muted-foreground">
                  <CategoryBadge category={menu.category} /> {menu.subcategory}
                </span>
              </Link>
              <FavoriteButton menu={menu} />
            </li>
          ))}
        </ul>
      ) : (
        <StateMessage title="불러오는 중입니다" />
      )}
    </>
  )
}
