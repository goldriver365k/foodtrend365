import { Search } from 'lucide-react'
import { useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { Input } from '@/components/ui/input'
import { CHART_PATHS } from './nav-items'

export function SearchBox() {
  const { pathname } = useLocation()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const urlValue = params.get('q') ?? ''
  const onChart = CHART_PATHS.includes(pathname)

  // 한글 조합이 끊기지 않도록 입력값은 직접 보관하고, 주소가 바뀌면 맞춘다.
  const [value, setValue] = useState(urlValue)
  const [seen, setSeen] = useState(urlValue)
  if (seen !== urlValue) {
    setSeen(urlValue)
    if (urlValue !== value.trim()) setValue(urlValue)
  }

  function apply(text: string) {
    const next = new URLSearchParams(params)
    if (text.trim()) next.set('q', text.trim())
    else next.delete('q')
    setParams(next, { replace: true, preventScrollReset: true })
  }

  return (
    <form
      role="search"
      className="relative"
      onSubmit={(event) => {
        event.preventDefault()
        if (onChart) apply(value)
        else navigate({ pathname: '/', search: new URLSearchParams({ q: value.trim() }).toString() })
      }}
    >
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        enterKeyHint="search"
        aria-label="통합 검색"
        placeholder="메뉴명, 업종 검색"
        value={value}
        onChange={(event) => {
          setValue(event.target.value)
          if (onChart) apply(event.target.value)
        }}
        className="h-10 rounded-full pl-9 text-base md:text-sm"
      />
    </form>
  )
}
