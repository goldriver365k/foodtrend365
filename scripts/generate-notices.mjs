// 배포물에 포함되는 오픈소스(운영 의존성 + CSS 를 제공하는 도구)의 라이선스 전문을 모은다.
import { execSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const paths = execSync('npm ls --omit=dev --all --parseable', { encoding: 'utf8' })
  .trim()
  .split('\n')
  .slice(1)
for (const name of ['tailwindcss', 'shadcn']) paths.push(resolve('node_modules', name))

// 패키지에 라이선스 파일이 없는 경우 저장소의 원문을 사용한다.
const fallback = {
  shadcn: 'scripts/licenses/shadcn-ui.txt',
  pretendard: 'scripts/licenses/pretendard.txt',
}

const sections = new Map()
for (const dir of paths) {
  const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
  const file = readdirSync(dir).find((f) => /^(licen[sc]e|copying)/i.test(f))
  const text = file
    ? readFileSync(join(dir, file), 'utf8')
    : existsSync(fallback[pkg.name] ?? '')
      ? readFileSync(fallback[pkg.name], 'utf8')
      : `License: ${pkg.license} (see package repository)`
  sections.set(pkg.name, `## ${pkg.name} ${pkg.version} (${pkg.license})\n\n${text.trim()}\n`)
}

// shadcn CLI 로 소스를 복사해 온 컴포넌트
sections.set(
  'magicui',
  `## magicui (MIT) - animated-gradient-text\n\n${readFileSync('scripts/licenses/magicui.txt', 'utf8').trim()}\n`,
)

mkdirSync('public', { recursive: true })
writeFileSync(
  'public/third-party-notices.txt',
  `FOODTREND365 third-party notices\n\n${[...sections.keys()].sort().map((k) => sections.get(k)).join('\n---\n\n')}`,
)
console.log(`third-party notices: ${sections.size} packages`)
