# FOODTREND365 (푸드트랜드365)

국내외 외식업 트렌드 및 인기 메뉴 순위 분석 플랫폼의 웹 UI입니다.

> 지금 보이는 순위·지수는 화면 개발용 **DEMO 예시 데이터**이며 실제 조사 결과가 아닙니다.

## 실행

Node.js 22 이상이 필요합니다.

```bash
npm install
```

```bash
npm run dev
```

| 명령 | 내용 |
| --- | --- |
| `npm run build` | 타입 검사 후 `dist/` 생성 |
| `npm test` | 데이터 계층 테스트 |
| `npm run lint` | oxlint 검사 |

배포 서버는 모든 경로를 `index.html`로 돌려줘야 합니다(SPA).

## 구조

```
src/data/        타입, API 어댑터, DEMO 데이터  (UI 와 분리)
src/theme/       색상 토큰, 브랜드 강조 색상
src/components/  화면 컴포넌트 (ui/ 는 shadcn/ui)
src/pages/       페이지
```

## 메뉴

| 메뉴 | 경로 | 상태 |
| --- | --- | --- |
| 인기차트 (TOP 100 · NEW 30) | `/` | 동작 |
| 급상승 (HOT 50) | `/rising` | 동작 |
| SNS 차트 | `/sns` | 동작 |
| 해외 트렌드 | `/global` | 동작 |
| 메뉴 상세 | `/menu/:id` | 동작 |
| MY 관심 메뉴 | `/my` | 브라우저에 저장 |
| 브랜드 · 메뉴 연구소 · 식재료 · 외식업 뉴스 · 로그인 | | 준비 중 |

## 실제 API 연결

`.env.example`을 `.env`로 복사하고 `VITE_API_BASE_URL`을 입력합니다. 이 값이 있으면 실제
API만 사용하며, 실패하면 오류 화면을 보여주고 예시 데이터로 대체하지 않습니다.

| 요청 | 응답 |
| --- | --- |
| `GET /rankings?chart&period&country&platform&category&search` | `{ entries: RankingEntry[] }` |
| `GET /menus/:id?period&country&platform` | `MenuDetail`, 없으면 404 |
| `GET /menus?ids=a,b` | `{ menus: Menu[] }` |

형식은 `src/data/types.ts`에 있습니다. `country`는 국내 차트가 `kr`, 해외 트렌드가
`overseas | us | jp | cn | fr`입니다. 차트별 개수 제한과 순위 계산은 서버가 담당하며,
`search`가 있으면 제한 없이 실제 순위를 담아 돌려줍니다.

## 네이버 검색 데이터 수집

1. [네이버 클라우드 플랫폼](https://www.ncloud.com) 콘솔에서 `Application Services > NAVER API HUB`
   이용을 신청하고, Application 을 등록할 때 검색어 트렌드를 선택합니다.
2. Application 의 `인증 정보`에서 Client ID 와 Client Secret 을 확인해 `.env`에 넣습니다.
   `.env`는 저장소에 올리지 않습니다.

   ```
   NAVER_CLIENT_ID=
   NAVER_CLIENT_SECRET=
   VITE_NAVER_SNAPSHOT_URL=/data/naver.json
   ```

3. `npm run collect:naver`를 실행하면 `public/data/naver.json`이 만들어집니다(요청 약 80회).

### GitHub Actions 에서 실행

저장소 `Settings > Secrets and variables > Actions` 에 `NAVER_CLIENT_ID`, `NAVER_CLIENT_SECRET` 을
저장한 뒤, `Actions > 네이버 검색 트렌드 수집 > Run workflow` 를 누릅니다.
수집 파일은 기본적으로 보관하지 않습니다.

- 지수는 `100 × √(기간 평균 검색량 ÷ 최댓값)`인 임시 산식입니다(`src/data/naver/snapshot.ts`).
- 파일에는 계산한 지수만 담습니다. 네이버 응답값은 저장하지 않습니다.
- 네이버 값은 상댓값이라 모든 요청에 기준 메뉴(`김치찌개`)를 넣어 척도를 맞춥니다.
- 메뉴 이름을 그대로 검색어로 씁니다. 뜻이 여러 개인 이름은 검색어를 다듬어야 합니다.
- 공개 전에 [이용 약관](https://www.ncloud.com/product/applicationService/NAVERAPIHUB) 7.2·7.3 조를
  확인하세요. 저장·가공·배포 범위는 네이버에 문의가 필요하며, 광고와 이용 대가 수취는 제한됩니다.

## 색상

색상은 `src/theme/tokens.css`의 토큰으로만 사용합니다. 강조 색상은
`orange | jade | violet | pink` 중에서 `VITE_BRAND_ACCENT`로 바꾸며, 관리자 페이지에서는
`applyBrandAccent()`를 호출하면 됩니다. 순위 상승은 레드, 하락은 블루입니다.
업종마다 고유한 색이 있으며(`src/theme/category-tones.ts`), Radix 색상 단계 3~4는 배경,
9는 강조, 11은 글자에 씁니다.

## 음식 사진

현재는 업종 아이콘 자리표시를 씁니다. 사용 권한이 있는 정사각형 사진 주소를
`Menu.imageUrl`에 넣으면 그 사진이 표시됩니다.

## 오픈소스

| 구성 | 버전 | 라이선스 |
| --- | --- | --- |
| [shadcn/ui](https://github.com/shadcn-ui/ui) | 4.24 | MIT |
| [Radix Colors](https://github.com/radix-ui/colors) | 3.0 | MIT |
| [Tailwind CSS](https://github.com/tailwindlabs/tailwindcss) | 4.3 | MIT |
| [TanStack Table](https://github.com/TanStack/table) | 9.3 | MIT |
| [Lucide](https://github.com/lucide-icons/lucide) | 1.96 | ISC |
| [Pretendard](https://github.com/orioncactus/pretendard) | 1.3 | OFL-1.1 |
| [Recharts](https://github.com/recharts/recharts) | 3.11 | MIT |

헤더 로고 글자에는 [Magic UI](https://github.com/magicuidesign/magicui)(MIT)의
`animated-gradient-text`를 사용합니다. 동작 줄이기 설정에서는 움직이지 않습니다.

React 19, TypeScript 7, Vite 8, React Router 8을 함께 사용합니다. 라이선스 전문은 빌드할 때
`third-party-notices.txt`로 생성되어 화면 하단에서 열립니다.

## 식재료 가격 수집

한국농수산식품유통공사의 [지역별 품목별 도·소매 가격](https://www.data.go.kr/data/15156062/openapi.do)에서
서울 소매가 최근 30일을 받아 `public/data/prices.json` 을 만듭니다.

- GitHub 시크릿(또는 `.env`)에 `DATA_GO_KR_KEY` 를 저장한 뒤 `npm run collect:prices` 또는
  `Actions > 식재료 가격 수집` 을 실행합니다.
- 화면에서 읽으려면 `VITE_PRICES_SNAPSHOT_URL=/data/prices.json` 을 설정합니다.
- 공개 전에 위 페이지의 이용허락범위를 확인하세요.

## 위키백과 조회수 수집 (해외 트렌드)

[Wikimedia Pageviews API](https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/documentation/access-policy.html)
(데이터 CC0 1.0, 키 불필요)에서 메뉴별 문서 조회수를 받아 `public/data/wiki.json` 을 만듭니다.

- `npm run collect:wiki` 또는 `Actions > 위키백과 조회수 수집` 을 실행합니다.
- 화면에서 읽으려면 `VITE_WIKI_SNAPSHOT_URL=/data/wiki.json` 을 설정합니다.
- 국가가 아니라 **언어별** 값입니다. 미국=영어, 일본=일본어, 프랑스=프랑스어 문서이며 중국은 제공하지 않습니다.
- 문서 제목은 `src/data/wiki/titles.ts` 에 있고, 문서가 없는 메뉴는 해외 순위에서 빠집니다.

## 사이트 배포 (GitHub Pages)

저장소 `Settings > Pages > Source` 를 `GitHub Actions` 로 설정하면, `사이트 배포` 워크플로가
매일 자료를 수집해 https://goldriver365k.github.io/foodtrend365/ 에 올립니다.
식재료 가격과 해외 트렌드(위키백과)는 실제 자료이고, 국내 순위는 DEMO 입니다.

## 메뉴 연구소 (`/lab`)

- 해외 관심도 비교: 위키백과 조회수 지수로 메뉴 3개까지 비교합니다.
- 원가 계산기: 식재료 소매가로 재료비와 원가율을 계산합니다. 입력값은 저장하지 않습니다.

## 브랜드·외식업 뉴스

`DATA_GO_KR_KEY` 와 아래 자료의 활용신청이 필요합니다. `npm run collect:brands`, `npm run collect:news` 또는
`사이트 배포` 워크플로가 수집합니다.

- 브랜드: 공정거래위원회 가맹정보 [15125467](https://www.data.go.kr/data/15125467/openapi.do),
  [15110284](https://www.data.go.kr/data/15110284/openapi.do). 사업자번호와 대표자 이름은 저장하지 않습니다.
- 뉴스: 정책브리핑 정책뉴스 [15095335](https://www.data.go.kr/data/15095335/openapi.do). 제목과 원문 주소만 저장합니다.
