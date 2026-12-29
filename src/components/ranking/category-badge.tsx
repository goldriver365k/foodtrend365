import { Badge } from '@/components/ui/badge'
import type { Category } from '@/data/types'
import { CATEGORY_TONES } from '@/theme/category-tones'

export function CategoryBadge({ category }: { category: Category }) {
  return (
    <Badge data-tone={CATEGORY_TONES[category]} className="bg-tone-soft font-semibold text-tone-text">
      {category}
    </Badge>
  )
}
