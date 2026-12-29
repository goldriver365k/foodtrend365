import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { COUNTRY_LABELS, PLATFORM_LABELS } from '@/data/labels'
import { CATEGORIES } from '@/data/types'
import { useFilters } from '@/hooks/use-filters'
import { cn } from '@/lib/utils'

const SOURCE_DOTS: Record<string, string> = {
  instagram: 'bg-(--source-instagram)',
  youtube: 'bg-(--source-youtube)',
  tiktok: 'bg-(--source-tiktok)',
  naver: 'bg-(--source-naver)',
  google: 'bg-(--source-google)',
}

function FilterSelect({ label, value, options, onChange }: {
  label: string
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className="shrink-0 rounded-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper">
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

/** 국가·업종·데이터 출처 필터. 좁은 화면에서는 가로로 밀어서 본다. */
export function FilterBar() {
  const { query, countries, platforms, setFilter } = useFilters()
  return (
    <div className="scroll-strip items-center gap-2 py-3">
      {countries.length > 1 && (
        <FilterSelect
          label="국가"
          value={query.country}
          options={countries.map((value) => ({ value, label: COUNTRY_LABELS[value] }))}
          onChange={(value) => setFilter('country', value)}
        />
      )}
      <FilterSelect
        label="업종"
        value={query.category}
        options={[
          { value: 'all', label: '전체 업종' },
          ...CATEGORIES.map((value) => ({ value, label: value })),
        ]}
        onChange={(value) => setFilter('category', value)}
      />
      <span className="mx-1 h-5 w-px shrink-0 bg-border" aria-hidden />
      <div role="group" aria-label="데이터 출처" className="flex shrink-0 gap-1">
        {platforms.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={query.platform === value}
            onClick={() => setFilter('platform', value)}
            className={cn(
              'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm whitespace-nowrap',
              query.platform === value
                ? 'bg-primary font-semibold text-primary-foreground'
                : 'text-muted-foreground hover:bg-accent',
            )}
          >
            {value in SOURCE_DOTS && (
              <span className={cn('size-2 rounded-full', SOURCE_DOTS[value])} aria-hidden />
            )}
            {PLATFORM_LABELS[value]}
          </button>
        ))}
      </div>
    </div>
  )
}
