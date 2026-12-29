// 네이버 검색어 트렌드를 수집해 지수만 담은 public/data/naver.json 을 만든다.
import { mkdirSync, renameSync, writeFileSync } from 'node:fs'
import { MENUS } from '../src/data/menus.ts'
import { collectNaver } from '../src/data/naver/collect.ts'

// GitHub Actions 에서는 원인을 주석(annotation)으로 남겨 로그를 열지 않아도 보이게 한다.
function fail(message: string): never {
  console.error(process.env.GITHUB_ACTIONS ? `::error::${message.replace(/\r?\n/g, ' ')}` : message)
  process.exit(1)
}

// 붙여 넣을 때 섞이는 앞뒤 공백·줄바꿈은 제거한다.
const clientId = process.env.NAVER_CLIENT_ID?.trim()
const clientSecret = process.env.NAVER_CLIENT_SECRET?.trim()
const missing = [!clientId && 'NAVER_CLIENT_ID', !clientSecret && 'NAVER_CLIENT_SECRET'].filter(Boolean)
if (!clientId || !clientSecret) {
  fail(`${missing.join(', ')} 값이 필요합니다. (.env 파일 또는 GitHub Actions 시크릿)`)
}

// 모두 성공했을 때만 파일을 바꾼다.
const snapshot = await collectNaver(MENUS, { clientId, clientSecret }).catch((error: unknown) =>
  fail(error instanceof Error ? error.message : String(error)),
)
mkdirSync('public/data', { recursive: true })
writeFileSync('public/data/naver.json.tmp', JSON.stringify(snapshot))
renameSync('public/data/naver.json.tmp', 'public/data/naver.json')
const { day } = snapshot.periods
console.log(`저장 완료: 메뉴 ${Object.keys(day.values).length}개, ${day.endDate}까지`)
