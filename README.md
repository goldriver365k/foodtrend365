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
