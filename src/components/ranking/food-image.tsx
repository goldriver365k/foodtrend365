import {
  Beef, Beer, CakeSlice, Coffee, Croissant, CupSoda, Drumstick, Fish,
  Hamburger, Pizza, Soup, Utensils, type LucideIcon,
} from 'lucide-react'
import type { Category, Menu } from '@/data/types'
import { cn } from '@/lib/utils'
import { CATEGORY_TONES } from '@/theme/category-tones'

const ICONS: Record<Category, LucideIcon> = {
  한식: Beef, 분식: Utensils, 중식: Soup, 일식: Fish, 양식: Pizza, 아시안: Soup,
  치킨: Drumstick, '버거·샌드위치': Hamburger, '카페·디저트': CakeSlice,
  베이커리: Croissant, 음료: Coffee, 주점: Beer,
}

/** 정사각형 음식 사진. 사진이 없으면 업종 아이콘 자리표시를 보여준다. */
export function FoodImage({ menu, className }: { menu: Menu; className?: string }) {
  const Icon = menu.subcategory === '논커피' ? CupSoda : ICONS[menu.category] ?? Utensils
  const box = cn('aspect-square shrink-0 rounded-md', className)

  if (menu.imageUrl) {
    return <img src={menu.imageUrl} alt={menu.name} loading="lazy" className={cn(box, 'object-cover')} />
  }
  return (
    <span
      role="img"
      aria-label={`${menu.name} 사진 준비 중`}
      data-tone={CATEGORY_TONES[menu.category]}
      className={cn(box, 'grid place-items-center bg-tone-soft text-tone-text')}
    >
      <Icon className="size-1/2" strokeWidth={1.5} />
    </span>
  )
}
