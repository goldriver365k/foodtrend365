// 공공데이터포털 수집 스크립트의 공통 처리: 키 읽기, 오류 표시, 파일 저장.
import { mkdirSync, renameSync, writeFileSync } from 'node:fs'

const actions = Boolean(process.env.GITHUB_ACTIONS)

export async function run<T>(file: string, collect: (key: string) => Promise<T>, describe: (data: T) => string) {
  const raw = process.env.DATA_GO_KR_KEY?.trim() ?? ''
  // 포털은 인코딩된 키와 디코딩된 키를 함께 보여준다. 어느 쪽을 넣어도 동작하게 한다.
  const key = /%[0-9A-F]{2}/i.test(raw) ? decodeURIComponent(raw) : raw
  const fail = (message: string): never => {
    const safe = [raw, key, encodeURIComponent(key)]
      .reduce((out, secret) => (secret ? out.replaceAll(secret, '***') : out), message)
      .replace(/\r?\n/g, ' ')
    console.error(actions ? `::error::${safe}` : safe)
    process.exit(1)
  }
  if (!key) fail('DATA_GO_KR_KEY 값이 필요합니다. (.env 파일 또는 GitHub Actions 시크릿)')

  const data = await collect(key).catch((error: Error) =>
    fail(`${file}: ${error.message} ${(error.cause as Error | undefined)?.message ?? ''}`),
  )
  mkdirSync('public/data', { recursive: true })
  writeFileSync(`public/data/${file}.tmp`, JSON.stringify(data))
  renameSync(`public/data/${file}.tmp`, `public/data/${file}`)
  console.log(actions ? `::notice::${describe(data)}` : describe(data))
}
