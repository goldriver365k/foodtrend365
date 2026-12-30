// 외식 가맹 브랜드 목록을 public/data/brands.json 으로 저장한다.
import { collectBrands } from '../src/data/brands/collect.ts'
import { run } from './data-go-kr-cli.ts'

await run('brands.json', collectBrands, (data) =>
  `저장 완료: ${data.year}년 외식 브랜드 ${data.brands.length}개, 가맹점 규모 구간 ${data.sizes.length}개`)
