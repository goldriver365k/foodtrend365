import { BarChart3, Flame, Globe, House, User } from 'lucide-react'

export const NAV_ITEMS = [
  { to: '/', label: '인기차트' },
  { to: '/rising', label: '급상승' },
  { to: '/brands', label: '브랜드' },
  { to: '/sns', label: 'SNS 차트' },
  { to: '/global', label: '해외 트렌드' },
  { to: '/lab', label: '메뉴 연구소' },
  { to: '/ingredients', label: '식재료' },
  { to: '/news', label: '외식업 뉴스' },
]

export const CHART_PATHS = ['/', '/rising', '/sns', '/global']

export const TAB_ITEMS = [
  { to: '/', label: '홈', icon: House },
  { to: '/charts', label: '차트', icon: BarChart3 },
  { to: '/rising', label: '급상승', icon: Flame },
  { to: '/global', label: '해외', icon: Globe },
  { to: '/my', label: 'MY', icon: User },
]
