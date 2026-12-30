// 외식·식품 관련 정책뉴스 제목을 public/data/news.json 으로 저장한다.
import { collectNews } from '../src/data/news/collect.ts'
import { run } from './data-go-kr-cli.ts'

await run('news.json', collectNews, (data) => `저장 완료: 외식·식품 정책뉴스 ${data.items.length}건`)
