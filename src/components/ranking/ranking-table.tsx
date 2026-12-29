import { createColumnHelper, tableFeatures, useTable } from '@tanstack/react-table'
import { ChevronRight } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import type { RankingEntry } from '@/data/types'
import { useFilters } from '@/hooks/use-filters'
import { CategoryBadge } from './category-badge'
import { FavoriteButton } from './favorite-button'
import { FoodImage } from './food-image'
import { RankChange } from './rank-change'

const features = tableFeatures({})
const column = createColumnHelper<typeof features, RankingEntry>()

function MenuLink({ id, children, ...props }: { id: string; children: React.ReactNode; className?: string; 'aria-label'?: string }) {
  const { pathname, search } = useLocation()
  const { query } = useFilters()
  // 경로별 기본 범위(SNS 종합, 해외 전체)도 상세 페이지로 넘긴다.
  const params = new URLSearchParams(search)
  if (query.country !== 'kr') params.set('country', query.country)
  if (query.platform !== 'all') params.set('platform', query.platform)
  if (pathname !== '/') params.set('from', pathname)
  return (
    <Link to={{ pathname: `/menu/${id}`, search: params.toString() }} {...props}>
      {children}
    </Link>
  )
}

const columns = column.columns([
  column.accessor('rank', {
    header: '순위',
    cell: ({ row }) => (
      <div className="flex flex-col items-center">
        <span
          className={
            row.original.rank <= 3
              ? 'grid size-8 place-items-center rounded-full bg-brand-solid text-base font-extrabold text-white tabular-nums'
              : 'text-lg font-bold tabular-nums'
          }
        >
          {row.original.rank}
        </span>
        <span className="sm:hidden">
          <RankChange {...row.original} />
        </span>
      </div>
    ),
  }),
  column.display({
    id: 'change',
    header: '변동',
    cell: ({ row }) => <RankChange {...row.original} />,
  }),
  column.display({
    id: 'image',
    header: () => <span className="sr-only">음식 이미지</span>,
    cell: ({ row }) => <FoodImage menu={row.original.menu} className="size-14" />,
  }),
  column.accessor('menu.name', {
    id: 'name',
    header: '메뉴명',
    cell: ({ row }) => {
      const { menu, trendIndex } = row.original
      return (
        <MenuLink id={menu.id} className="block min-w-0 hover:underline">
          <span className="block truncate text-base font-semibold">{menu.name}</span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-sm text-muted-foreground md:hidden">
            <CategoryBadge category={menu.category} />
            <span className="shrink-0 whitespace-nowrap">지수 {trendIndex.toFixed(1)}</span>
          </span>
        </MenuLink>
      )
    },
  }),
  column.display({
    id: 'category',
    header: '업종 · 세부 분류',
    cell: ({ row }) => (
      <span className="flex items-center gap-2 text-sm text-muted-foreground">
        <CategoryBadge category={row.original.menu.category} />
        {row.original.menu.subcategory}
      </span>
    ),
  }),
  column.accessor('trendIndex', {
    header: '트렌드 지수',
    cell: ({ getValue }) => (
      <span className="flex items-center justify-end gap-2">
        <span className="h-1.5 w-14 overflow-hidden rounded-full bg-brand-soft" aria-hidden>
          <span className="block h-full rounded-full bg-brand" style={{ width: `${getValue()}%` }} />
        </span>
        <span className="w-9 font-bold tabular-nums">{getValue().toFixed(1)}</span>
      </span>
    ),
  }),
  column.display({
    id: 'detail',
    header: '상세',
    cell: ({ row }) => (
      <MenuLink
        id={row.original.menu.id}
        aria-label={`${row.original.menu.name} 상세보기`}
        className="inline-grid size-9 place-items-center rounded-lg text-muted-foreground hover:bg-accent"
      >
        <ChevronRight className="size-5" />
      </MenuLink>
    ),
  }),
  column.display({
    id: 'favorite',
    header: '관심',
    cell: ({ row }) => <FavoriteButton menu={row.original.menu} />,
  }),
])

/** 열 너비와 반응형 표시 여부 */
const COLUMN_CLASSES: Record<string, string> = {
  rank: 'w-11 text-center sm:w-14',
  change: 'hidden w-14 text-center sm:table-cell',
  image: 'w-17 sm:w-20',
  name: 'text-left',
  category: 'hidden w-48 text-left md:table-cell',
  trendIndex: 'hidden w-36 text-right md:table-cell',
  detail: 'hidden w-16 text-center sm:table-cell',
  favorite: 'w-11 text-center sm:w-14',
}

export function RankingTable({ entries, caption }: { entries: RankingEntry[]; caption: string }) {
  const table = useTable({ features, columns, data: entries, getRowId: (entry) => entry.menu.id })

  return (
    <table className="w-full table-fixed border-collapse">
      <caption className="sr-only">{caption}</caption>
      <thead className="border-b-2 border-brand text-xs text-muted-foreground">
        {table.getHeaderGroups().map((group) => (
          <tr key={group.id}>
            {group.headers.map((header) => (
              <th key={header.id} scope="col" className={`px-1 py-2 font-medium ${COLUMN_CLASSES[header.column.id]}`}>
                <table.FlexRender header={header} />
              </th>
            ))}
          </tr>
        ))}
      </thead>
      <tbody>
        {table.getRowModel().rows.map((row) => (
          <tr
            key={row.id}
            className={`border-b hover:bg-brand-soft ${row.original.rank <= 3 ? 'bg-brand-tint' : ''}`}
          >
            {row.getAllCells().map((cell) => (
              <td key={cell.id} className={`px-1 py-2.5 ${COLUMN_CLASSES[cell.column.id]}`}>
                <table.FlexRender cell={cell} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
