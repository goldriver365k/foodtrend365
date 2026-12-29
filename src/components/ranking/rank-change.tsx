import { ArrowDown, ArrowUp, Minus } from 'lucide-react'

export function RankChange({ rank, previousRank }: { rank: number; previousRank: number | null }) {
  const base = 'inline-flex items-center gap-0.5 text-xs font-semibold tabular-nums'
  if (previousRank === null) {
    return <span className={`${base} rounded-full bg-brand-solid px-1.5 text-white`}>NEW</span>
  }
  const diff = previousRank - rank
  if (diff === 0) {
    return (
      <span className={`${base} text-muted-foreground`}>
        <Minus className="size-3" aria-hidden />
        <span className="sr-only">변동 없음</span>
      </span>
    )
  }
  const up = diff > 0
  const Icon = up ? ArrowUp : ArrowDown
  return (
    <span
      className={`${base} rounded-full px-1.5 ${up ? 'bg-rank-up-soft text-rank-up' : 'bg-rank-down-soft text-rank-down'}`}
    >
      <Icon className="size-3" aria-hidden />
      {Math.abs(diff)}
      <span className="sr-only">{up ? '계단 상승' : '계단 하락'}</span>
    </span>
  )
}
