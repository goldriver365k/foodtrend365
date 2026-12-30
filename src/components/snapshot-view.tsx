import { StateMessage } from '@/components/state-message'
import { useAsync } from '@/hooks/use-async'

/** 수집 파일을 읽어 보여준다. 파일이 없거나 읽지 못하면 예시 값 없이 그 사실을 알린다. */
export function SnapshotView<T>({ url, isValid, children }: {
  url: string | undefined
  isValid: (data: T) => boolean
  children: (data: T) => React.ReactNode
}) {
  if (!url) return <StateMessage title="데이터 없음" description="아직 연결된 자료가 없습니다." />
  return <Loaded url={url} isValid={isValid}>{children}</Loaded>
}

function Loaded<T>({ url, isValid, children }: {
  url: string
  isValid: (data: T) => boolean
  children: (data: T) => React.ReactNode
}) {
  const { state, retry } = useAsync(url, async (signal) => {
    const response = await fetch(url, { signal })
    if (!response.ok) throw new Error(`수집 파일 오류 ${response.status}`)
    const data = (await response.json()) as T
    if (!isValid(data)) throw new Error('수집 파일 형식이 올바르지 않습니다.')
    return data
  })
  if (state.status === 'loading') return <StateMessage title="불러오는 중입니다" />
  if (state.status === 'error') return <StateMessage title="자료를 불러오지 못했습니다" onRetry={retry} />
  return children(state.data)
}
