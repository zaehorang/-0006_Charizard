# Red Slide Design System

첨부된 17장 슬라이드 몽타주에서 추출한 Phase A 디자인 시스템입니다. 모든 슬라이드는 1280×720 고정이며, catalog 용량을 넘는 입력은 잘라내지 않고 `OverflowError`를 발생시킵니다.

## 구성

- `tokens.json`: 관측 색상, 타이포그래피, 간격 및 신뢰도 기록
- `analysis/patterns.json`: 17장 레이아웃 분류와 관측 용량
- `catalog.json`: 작은 모델이 읽는 12개 컴포넌트 선택 설명서
- `rules.md`: 시각 문법, 선택 우선순위, 오버플로 정책
- `src/components/`: TypeScript React 슬라이드 컴포넌트

## 실행

```bash
npm install
npm run dev
```

갤러리는 catalog의 모든 example을 렌더링합니다.

구조화된 `ReviewedDeck` JSON을 정적 HTML과 발표자 노트로 렌더링할 수 있습니다.

```bash
npm run render:deck -- ../schemas/fixtures/reviewed-deck.valid.json /tmp/charizard-deck
npm run qa:deck -- /tmp/charizard-deck/index.html /tmp/charizard-deck/render-report.json
```

입력 계약은 `../schemas/presentation-pipeline.schema.json`이며, LLM이 HTML을 직접 작성하지 않습니다.

## 검증

```bash
npm run validate
npm run typecheck
npm test
npm run test:overflow
```

`test:overflow`는 프로덕션 빌드를 Chromium에서 직접 열어 각 `.slide`의 `scrollWidth/clientWidth`와 `scrollHeight/clientHeight`를 비교합니다.

## 사용 예

```tsx
import { renderToStaticMarkup } from "react-dom/server";
import { BulletList, OverflowError } from "./src";

try {
  const html = renderToStaticMarkup(
    <BulletList
      no={1}
      headline="평가 시스템이 필요한 이유"
      items={[
        { text: "첫 번째 원문 근거", source_ref: "report:p1" },
        { text: "두 번째 원문 근거", source_ref: "report:p2" }
      ]}
    />
  );
} catch (error) {
  if (error instanceof OverflowError) {
    // Phase B가 내용을 줄이지 않고 다음 슬라이드로 분할한다.
  }
}
```
