// 식재료 가격을 수집해 public/data/prices.json 을 만든다.
import { mkdirSync, renameSync, writeFileSync } from 'node:fs'
import { collectPrices } from '../src/data/prices/collect.ts'

const raw = process.env.DATA_GO_KR_KEY?.trim() ?? ''
// 포털은 인코딩된 키와 디코딩된 키를 함께 보여준다. 어느 쪽을 넣어도 동작하게 한다.
const key = /%[0-9A-F]{2}/i.test(raw) ? decodeURIComponent(raw) : raw
const actions = Boolean(process.env.GITHUB_ACTIONS)

function fail(message: string): never {
  const safe = [raw, key, encodeURIComponent(key)]
    .reduce((out, secret) => (secret ? out.replaceAll(secret, '***') : out), message)
    .replace(/\r?\n/g, ' ')
  console.error(actions ? `::error::${safe}` : safe)
  process.exit(1)
}

if (!key) fail('DATA_GO_KR_KEY 값이 필요합니다. (.env 파일 또는 GitHub Actions 시크릿)')

const snapshot = await collectPrices(key).catch((error: Error) =>
  fail(`${error.message} ${(error.cause as Error | undefined)?.message ?? ''}`),
)
mkdirSync('public/data', { recursive: true })
writeFileSync('public/data/prices.json.tmp', JSON.stringify(snapshot))
renameSync('public/data/prices.json.tmp', 'public/data/prices.json')

const latest = snapshot.items.reduce((max, item) => (item.date > max ? item.date : max), '')
const names = new Set(snapshot.items.map((item) => item.name))
const summary = `저장 완료: 품목 ${names.size}개, 품종·등급 ${snapshot.items.length}건, 최근 조사일 ${latest}`
console.log(actions ? `::notice::${summary}` : summary)
