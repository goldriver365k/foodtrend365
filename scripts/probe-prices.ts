// 식재료 가격 API(data.go.kr 15156062)의 접속, 키, 응답 형태를 확인한다. 아무것도 저장하지 않는다.
const URL_BASE = 'https://apis.data.go.kr/B552845/perRegion/price'
const SEOUL = '1101'
const RETAIL = '01'

const actions = Boolean(process.env.GITHUB_ACTIONS)
const oneLine = (text: string) => text.replace(/\r?\n/g, ' ')
const notice = (message: string) => console.log(actions ? `::notice::${oneLine(message)}` : message)

const raw = process.env.DATA_GO_KR_KEY?.trim() ?? ''
// 포털은 인코딩된 키와 디코딩된 키를 함께 보여준다. 어느 쪽을 넣어도 동작하게 한다.
const key = /%[0-9A-F]{2}/i.test(raw) ? decodeURIComponent(raw) : raw
const hide = (text: string) =>
  [raw, key, encodeURIComponent(key)].reduce((out, secret) => (secret ? out.replaceAll(secret, '***') : out), text)

function fail(message: string): never {
  console.error(actions ? `::error::${oneLine(hide(message))}` : hide(message))
  process.exit(1)
}

/** 응답 안에서 처음 나오는 객체 목록을 찾는다(감싸는 구조를 아직 모른다). */
function findRows(value: unknown, path = ''): { path: string; rows: Record<string, unknown>[] } | null {
  if (Array.isArray(value)) {
    return value.length && typeof value[0] === 'object' ? { path, rows: value } : null
  }
  if (value && typeof value === 'object') {
    for (const [name, child] of Object.entries(value)) {
      const found = findRows(child, path ? `${path}.${name}` : name)
      if (found) return found
    }
  }
  return null
}

if (!key) fail('DATA_GO_KR_KEY 값이 필요합니다. (GitHub Actions 시크릿)')

const ymd = (daysAgo: number) =>
  new Date(Date.now() + 9 * 3600_000 - daysAgo * 86_400_000).toISOString().slice(0, 10).replaceAll('-', '')

const url = new URL(URL_BASE)
url.search = new URLSearchParams({
  serviceKey: key,
  returnType: 'json',
  pageNo: '1',
  numOfRows: '1000',
  'cond[exmn_ymd::GTE]': ymd(14),
  'cond[exmn_ymd::LTE]': ymd(1),
  'cond[sgg_cd::EQ]': SEOUL,
  'cond[se_cd::EQ]': RETAIL,
}).toString()

const response = await fetch(url, { signal: AbortSignal.timeout(60_000) }).catch((error: Error) =>
  fail(`접속 실패: ${error.message} ${(error.cause as Error | undefined)?.message ?? ''}`),
)
const text = await response.text()
if (!response.ok) fail(`HTTP ${response.status}: ${text.slice(0, 300)}`)

let body: unknown
try {
  body = JSON.parse(text)
} catch {
  fail(`JSON 이 아닌 응답: ${text.slice(0, 300)}`)
}

const found = findRows(body)
if (!found) fail(`자료 목록이 없습니다: ${text.slice(0, 300)}`)
const items = new Set(found.rows.map((row) => row.item_nm))
const total = /"totalCount"\s*:\s*"?(\d+)/.exec(text)?.[1]
notice(`접속 성공. 전체 ${total ?? '?'}건 중 ${found.rows.length}건, 품목 ${items.size}개, 위치 ${found.path}`)
notice(`항목 이름: ${Object.keys(found.rows[0]).join(', ')}`)
notice(`예시 1건: ${hide(JSON.stringify(found.rows[0]))}`)
