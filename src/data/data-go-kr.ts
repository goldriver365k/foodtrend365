/* 공공데이터포털 호출에 공통으로 쓰는 것. */

const ATTEMPTS = 5

export interface Options {
  fetcher?: typeof fetch
  now?: Date
  retryDelay?: number
}

/** 해외 서버에서는 접속이 가끔 실패한다. 연결 자체가 안 될 때만 다시 시도한다. */
export async function fetchWithRetry(url: URL, { fetcher = fetch, retryDelay = 10_000 }: Options) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fetcher(url, { signal: AbortSignal.timeout(60_000) })
    } catch (error) {
      if (attempt >= ATTEMPTS) throw error
      await new Promise((resolve) => setTimeout(resolve, retryDelay * attempt))
    }
  }
}

export async function request(base: string, params: Record<string, string>, options: Options) {
  const url = new URL(base)
  url.search = new URLSearchParams(params).toString()
  const response = await fetchWithRetry(url, options)
  const text = await response.text()
  if (!response.ok) throw new Error(`공공데이터 API 오류 ${response.status}: ${text.slice(0, 300)}`)
  return text
}
