import { useCallback, useEffect, useState } from 'react'

export type AsyncState<T> =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'success'; data: T }

/** key 가 바뀌면 다시 불러온다. 이전 요청의 결과는 절대 보여주지 않는다. */
export function useAsync<T>(key: string, load: (signal: AbortSignal) => Promise<T>) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ id: string; state: AsyncState<T> }>()
  const id = `${key}#${attempt}`

  useEffect(() => {
    const controller = new AbortController()
    load(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setResult({ id, state: { status: 'success', data } })
      },
      (error) => {
        if (controller.signal.aborted) return
        console.error(error)
        setResult({ id, state: { status: 'error' } })
      },
    )
    return () => controller.abort()
    // load 는 렌더마다 새로 만들어지므로 key 로만 다시 실행한다.
  }, [id])

  const state: AsyncState<T> = result?.id === id ? result.state : { status: 'loading' }
  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  return { state, retry }
}
