// 위키백과 조회수를 수집해 지수만 담은 public/data/wiki.json 을 만든다.
import { mkdirSync, renameSync, writeFileSync } from 'node:fs'
import { MENUS } from '../src/data/menus.ts'
import { collectWiki } from '../src/data/wiki/collect.ts'

const actions = Boolean(process.env.GITHUB_ACTIONS)

const snapshot = await collectWiki(MENUS).catch((error: Error) => {
  const message = `${error.message} ${(error.cause as Error | undefined)?.message ?? ''}`
  console.error(actions ? `::error::${message.replace(/\r?\n/g, ' ')}` : message)
  process.exit(1)
})
mkdirSync('public/data', { recursive: true })
writeFileSync('public/data/wiki.json.tmp', JSON.stringify(snapshot))
renameSync('public/data/wiki.json.tmp', 'public/data/wiki.json')

const count = (market: 'us' | 'jp' | 'fr' | 'overseas') =>
  Object.keys(snapshot.markets[market].periods.day.values).length
const summary = `저장 완료: 해외 ${count('overseas')}개 (영어 ${count('us')}, 일본어 ${count('jp')}, 프랑스어 ${count('fr')}), ${snapshot.markets.overseas.periods.day.endDate}까지`
console.log(actions ? `::notice::${summary}` : summary)
