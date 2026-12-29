// 네이버 검색어 트렌드를 수집해 public/data/naver.json 을 만든다.
import { mkdirSync, renameSync, writeFileSync } from 'node:fs'
import { MENUS } from '../src/data/menus.ts'
import { collectNaver } from '../src/data/naver/collect.ts'

const { NAVER_CLIENT_ID: clientId, NAVER_CLIENT_SECRET: clientSecret } = process.env
if (!clientId || !clientSecret) {
  console.error('NAVER_CLIENT_ID 와 NAVER_CLIENT_SECRET 값이 필요합니다. (.env 파일 또는 GitHub Actions 시크릿)')
  process.exit(1)
}

// 모두 성공했을 때만 파일을 바꾼다.
const snapshot = await collectNaver(MENUS, { clientId, clientSecret })
mkdirSync('public/data', { recursive: true })
writeFileSync('public/data/naver.json.tmp', JSON.stringify(snapshot))
renameSync('public/data/naver.json.tmp', 'public/data/naver.json')
console.log(`저장 완료: 메뉴 ${Object.keys(snapshot.daily.values).length}개, ${snapshot.daily.dates.at(-1)}까지`)
