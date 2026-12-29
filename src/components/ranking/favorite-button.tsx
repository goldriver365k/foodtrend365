import { Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useFavorites } from '@/hooks/use-favorites'
import type { Menu } from '@/data/types'
import { cn } from '@/lib/utils'

export function FavoriteButton({ menu }: { menu: Menu }) {
  const { has, toggle } = useFavorites()
  const active = has(menu.id)
  return (
    <Button
      variant="ghost"
      size="icon-lg"
      aria-pressed={active}
      aria-label={`${menu.name} 관심 메뉴`}
      onClick={() => toggle(menu.id)}
    >
      <Heart className={cn('size-5', active ? 'fill-brand text-brand' : 'text-muted-foreground')} />
    </Button>
  )
}
