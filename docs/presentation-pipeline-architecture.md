# 발표자료 생성 파이프라인 아키텍처

이 문서는 `Charizard.ipynb`에 구현된 발표자료 생성 파이프라인을 설명한다. 특히 각 Crew와 Agent가 왜 필요한지, 무엇을 받아 어떤 판단을 하고, 그 결과를 누구에게 넘기는지를 중심으로 정리한다.

> 현재 구현과 목표 구조를 구분한다. 별도 표시가 없는 설명은 현재 노트북에 구현된 동작이다. 자동 복귀처럼 아직 코드로 연결되지 않은 동작은 **향후 자동화 목표**로 표시한다.

## 1. 해결하려는 문제

기존 방식은 단계별 결과를 자유형 텍스트로 전달하고 LLM이 HTML 조각까지 작성했다. 이 구조에는 다음 문제가 있었다.

- claim, 관계, 승인 상태를 코드로 검증하기 어렵다.
- 표 머리글과 메타데이터까지 claim이 되어 슬라이드가 과도하게 분할된다.
- 사람의 스토리라인 승인이 이후 실행을 막는 영속적인 게이트가 아니다.
- React 디자인 시스템을 우회해 별도 HTML/CSS를 생성한다.
- React에 구현된 `source_ref`, 용량 검사, `OverflowError`가 최종 생성 경로에 적용되지 않는다.
- 콘텐츠 생성과 렌더링 책임이 LLM 안에 섞여 있다.

현재 파이프라인은 **의미 설계 → 사람 승인 → 슬라이드 제작 → React 렌더링 → 화면 검증**으로 책임을 분리한다.

## 2. 전체 레이어

```mermaid
flowchart TB
    U[사용자] --> I[Interaction Layer<br/>Charizard.ipynb]
    I --> O[Orchestration Layer<br/>CrewAI · 승인 · 실행 상태]
    O --> A[Agent Layer<br/>Planning Crew · Production Crew]
    A --> C[Contract Layer<br/>JSON Schema · Pydantic]
    C --> R[Rendering Layer<br/>React Design System]
    R --> V[Validation Layer<br/>출처 · 계약 · 화면 QA]
    V --> S[Artifact Layer<br/>output/runs/run_id]
```

| 레이어 | 쉬운 설명 | 현재 책임 |
|---|---|---|
| Interaction | 사용자와 파이프라인이 만나는 곳 | 보고서·발표 조건 입력, 스토리라인 확인과 승인, 최종 미리보기 |
| Orchestration | 작업 순서를 통제하는 진행 관리자 | Agent 순차 실행, 승인 여부 확인, 실행 상태와 파일 저장 |
| Agent | 특정 판단을 담당하는 전문가 | 기획, 원문 구조화, 흐름 설계, 표현 설계, 카피 작성, 콘텐츠 검토 |
| Contract | 단계 사이의 공통 양식 | Pydantic과 JSON Schema로 필드·타입·허용값 검사 |
| Rendering | 설계서를 실제 화면으로 만드는 제작기 | `ReviewedDeck` JSON을 React 컴포넌트와 정적 HTML로 변환 |
| Validation | 결과가 규칙과 화면 조건을 만족하는지 확인 | 출처·승인 범위 검사, React 렌더링 검사, Playwright 화면 QA |
| Artifact | 실행 과정의 기록물 | 입력을 가공한 JSON, 승인본, HTML, 노트, 검증 보고서 저장 |

LLM Agent는 HTML, CSS, React 마크업을 작성하지 않는다. 최종 화면 렌더링은 React 디자인 시스템만 담당한다.

## 3. Crew, Agent, 계약, Artifact

### Crew

Crew는 여러 Agent와 Task를 정해진 순서로 실행하는 작업 묶음이다. 현재 두 개의 Crew가 있다.

- **Planning Crew**: 원문을 분석해 승인 가능한 발표 흐름을 만든다.
- **Production Crew**: 승인된 흐름 안에서 슬라이드 표현과 카피를 완성하고 검토한다.

Crew가 내용을 직접 판단하는 것은 아니다. Crew 안의 Agent가 각각 판단하고, Crew는 앞 Task의 결과가 다음 Task의 문맥으로 전달되도록 순서를 관리한다.

### Agent

Agent는 하나의 전문 역할을 맡는다. 각 Agent는 정해진 입력을 읽고 하나의 구조화된 결과를 만든다. 예를 들어 Source Mapper는 원문을 구조화하지만 슬라이드 레이아웃을 고르지 않고, Slide Brief Designer는 컴포넌트를 고르지만 본문 카피를 쓰지 않는다.

### 계약

계약은 Agent 사이에 전달되는 JSON의 형식이다. 필드 이름과 허용값은 Pydantic 모델과 `schemas/presentation-pipeline.schema.json`이 정의한다. 계약 덕분에 자유형 설명이 아니라 다음 단계가 읽을 수 있는 구조화된 데이터로 결과를 전달한다.

### Artifact

Artifact는 계약에 맞는 데이터를 실행 폴더에 파일로 저장한 것이다. 같은 내용이라도 메모리에서 다음 Task로 전달될 때는 “입력·출력 데이터”, 실행 폴더에 저장된 뒤에는 “Artifact”라고 부른다.

## 4. Agent 사이의 전달 흐름

```mermaid
flowchart LR
    INPUT[보고서·발표 조건]

    subgraph PC[Planning Crew · 의미와 흐름 설계]
        PP[Presentation Planner]
        SM[Source Mapper]
        SD[Storyline Designer]
        PP -->|PresentationPlan| SM
        SM -->|SourceMap| SD
    end

    INPUT --> PP
    INPUT --> SM
    PP -->|PresentationPlan| SD
    SD -->|StorylineProposal| GATE{사용자 승인}
    GATE -->|ApprovedStoryline| BD

    subgraph PR[Production Crew · 슬라이드 제작]
        BD[Slide Brief Designer]
        CW[Content Writer]
        CR[Content Reviewer]
        BD -->|SlideBriefDeck| CW
        CW -->|DraftDeck| CR
    end

    SM -.->|SourceMap| BD
    SM -.->|SourceMap| CW
    SM -.->|SourceMap| CR
    GATE -.->|ApprovedStoryline| CW
    GATE -.->|ApprovedStoryline| CR
    CR -->|ReviewedDeck| REACT[React Renderer]
    REACT -->|HTML · Notes| QA[Browser QA]
    QA --> OUT[최종 Artifact]
```

점선은 원문 사실이나 승인 범위를 확인하기 위해 다시 참조하는 입력을 뜻한다. 실제 Production Crew 실행 시 `ApprovedStoryline`, `SourceMap`, 승인 해시, 실행 ID, 표지 정보가 함께 전달된다.

`PresentationRequest` 타입은 JSON Schema에 정의되어 있지만 현재 노트북은 이 객체를 생성하지 않는다. 보고서, 청중, 발표 시간, 전달 형태, 발표 목적을 Crew 입력값으로 직접 전달한다.

## 5. Planning Crew

### 목적과 경계

Planning Crew는 “무엇을 어떤 순서로 전달할지”를 정한다. 슬라이드의 실제 컴포넌트와 카피는 정하지 않는다.

- **시작 입력**: 보고서 전문, 청중, 발표 시간, 전달 형태, 발표 목적
- **내부 순서**: Presentation Planner → Source Mapper → Storyline Designer
- **최종 결과**: `PresentationPlan`, `SourceMap`, `StorylineProposal`
- **종료 조건**: 세 결과가 계약과 커버리지 검사를 통과하고 실행 폴더에 저장됨
- **사용자 개입**: `StorylineProposal`의 의미 순서와 claim 묶음을 승인하거나 수정 요청

### 5.1 Presentation Planner

**답해야 하는 질문:** 이 보고서를 주어진 청중과 시간에 어떤 범위와 흐름으로 전달해야 하는가?

- **받는 것**: 보고서 전문, 청중, 발표 시간, 전달 형태, 발표 목적
- **판단하는 것**: 문서 유형, 문서의 특징, 권장 본문 장수, 원문 순서 정책, 추출 초점, 전체 스토리 뼈대
- **만드는 것**: `PresentationPlan`
- **다음 사용처**: Source Mapper가 무엇을 중점적으로 추출할지 참고하고, Storyline Designer가 발표 분량과 흐름을 설계할 때 사용한다.
- **하지 않는 일**: 새로운 전략·결론·효과를 제안하거나 원문 claim을 슬라이드에 배치하지 않는다.

`PresentationPlan`은 “자료의 내용”이 아니라 “전달 계획”이다.

### 5.2 Source Mapper

**답해야 하는 질문:** 원문에 실제로 존재하는 의미와 관계는 무엇이며, 어디에서 나왔는가?

- **받는 것**: 보고서 전문과 앞 Task의 `PresentationPlan`
- **판단하는 것**: 각 항목이 주장, 근거, 배경, 메타데이터, 스키마 중 무엇인지와 원문에 명시된 관계
- **보존하는 것**: 원문 표현, 원문 위치, 시점·조건·대상·정도·확실성 같은 한정어
- **만드는 것**: `SourceMap`
- **다음 사용처**: 이후 모든 Agent가 사실을 확인하는 유일한 원문 지도 역할을 한다.
- **하지 않는 일**: 원문에 없는 인과·대비·조건 관계를 추론하거나 모든 문장을 독립 claim으로 만들지 않는다.

`SourceMap`의 각 항목에는 `c1`, `c2` 같은 ID가 붙는다. 화면 문구와 발표자 노트는 이 ID를 통해 원문으로 추적된다.

여기서 claim은 좁은 의미의 “주장 문장”만 뜻하지 않는다. 발표에서 보존해야 하는 주장, 근거, 배경, 사례 등의 의미 단위를 추적하기 위한 항목이다. 제목·작성자·섹션명은 `metadata`, 표 머리글은 `schema`로 분류되며 의미 콘텐츠 커버리지에서는 제외된다.

### 5.3 Storyline Designer

**답해야 하는 질문:** 원문의 의미를 빠뜨리지 않으면서 무엇을 함께 묶고 어떤 순서로 보여줘야 하는가?

- **받는 것**: `PresentationPlan`, `SourceMap`
- **판단하는 것**: 같은 결론을 설명하는 claim 묶음, 화면에 둘 claim과 노트로 보낼 보충 claim, 의미 단위의 순서
- **만드는 것**: `StorylineProposal`
- **다음 사용처**: Notebook이 사용자에게 승인 화면으로 보여주고, 승인 후 Production Crew의 변경 불가능한 의미 기준이 된다.
- **하지 않는 일**: 레이아웃·React 컴포넌트를 고르거나 새로운 결론을 만들지 않는다.

`StorylineProposal`의 `StorylineUnit`은 슬라이드와 정확히 같은 개념이 아니다. 하나의 승인된 의미 단위가 컴포넌트 용량 때문에 여러 슬라이드로 나뉠 수 있기 때문이다.

원문 순서를 바꾸는 경우 기존 순서, 제안 순서, 변경 이유를 함께 기록한다. `coverage_claim_ids`는 `metadata/schema`를 제외한 모든 의미 claim과 정확히 일치해야 한다.

### 승인 게이트

Planning Crew는 `StorylineProposal`을 저장한 뒤 사용자의 결정을 기다린다.

사용자는 다음 내용을 확인한다.

- 발표의 메시지 순서
- 같은 장면에서 함께 설명할 claim 묶음
- 화면과 발표자 노트에 배치할 의미
- 원문 순서가 바뀐 경우 그 이유
- 예상 본문 장수

승인하면 Notebook이 proposal 내용의 SHA-256 해시와 승인 시간을 추가해 `ApprovedStoryline`을 만든다. 즉, `ApprovedStoryline`은 Agent가 새로 작성하는 결과가 아니라 **사용자가 승인한 proposal을 Notebook이 봉인한 결과**다.

승인 해시는 Production Crew가 승인된 내용을 다른 버전으로 바꾸거나 잘못 참조하지 않았는지 확인하는 실행 게이트다.

수정 요청을 누르면 피드백이 파일로 저장되고 상태가 `PLANNING`으로 바뀐다. 현재는 피드백을 반영해 Storyline Designer를 자동 재실행하지 않으므로 사용자가 해당 단계를 다시 실행해야 한다.

## 6. Production Crew

### 목적과 경계

Production Crew는 “승인된 의미를 어떤 화면 구조와 문구로 표현할지”를 정한다. 승인된 claim 묶음과 의미 순서를 임의로 바꾸지 않는다.

- **시작 조건**: 해시 검사를 통과한 `ApprovedStoryline`이 있고 실행 상태가 `APPROVED`
- **공통 입력**: `ApprovedStoryline`, `SourceMap`, 승인 해시, 실행 ID, 표지 정보
- **내부 순서**: Slide Brief Designer → Content Writer → Content Reviewer
- **최종 결과**: `SlideBriefDeck`, `DraftDeck`, `ReviewedDeck`
- **종료 조건**: `ReviewedDeck.review_status`가 `pass`이고 출처·승인 범위 검사를 통과함
- **사용자 개입**: 의미 구조 변경이 필요해 `needs_reapproval`이 반환된 경우 재기획·재승인

### 6.1 Slide Brief Designer

**답해야 하는 질문:** 승인된 의미 관계를 가장 직접적으로 보여주는 화면 구조는 무엇인가?

- **받는 것**: `ApprovedStoryline`, `SourceMap`, React 컴포넌트 Catalog, 승인 해시
- **판단하는 것**: 정보 관계 패턴과 그 관계에 맞는 컴포넌트
- **만드는 것**: `SlideBriefDeck`
- **다음 사용처**: Content Writer가 정해진 구조 안에서 헤드라인, 본문, 노트를 작성한다.
- **하지 않는 일**: 본문 카피를 작성하거나 claim을 다른 의미 단위로 이동하지 않는다.

정보 관계를 먼저 `statement`, `comparison`, `sequence`, `flow`, `table`, `number` 등으로 판정한 뒤 `BulletList`, `CompareTwoCol`, `StepFlow`, `FlowDiagram` 같은 컴포넌트를 선택한다.

한 의미 단위가 컴포넌트 용량을 넘는다고 판단하면 동일한 `storyline_unit_id`를 유지한 여러 `SlideBrief`로 나눈다. `split_index`와 `split_total`은 이 분할 순서를 기록한다.

### 6.2 Content Writer

**답해야 하는 질문:** 승인된 의미와 원문 근거를 화면만 읽어도 이해할 수 있는 문구로 어떻게 작성할 것인가?

- **받는 것**: 앞 Task의 `SlideBriefDeck`, `ApprovedStoryline`, `SourceMap`, 실행·표지 정보
- **판단하는 것**: 헤드라인, 짧은 라벨, 완결된 본문 설명, takeaway, 발표자 노트
- **만드는 것**: `DraftDeck`
- **다음 사용처**: Content Reviewer가 원문과 승인본에 대조해 교정한다.
- **하지 않는 일**: 컴포넌트를 임의로 바꾸거나 원문에 없는 결론·효과·경고·제언을 추가하지 않는다.

화면 문구와 발표자 노트에는 모두 `source_claim_ids`가 붙는다. 핵심 논리는 화면에 두고, 반복 설명과 부연만 발표자 노트에 둔다.

현재 `DraftDeck`이라는 별도 Pydantic·JSON Schema 타입은 없다. Content Writer는 `ReviewedDeck`과 같은 구조를 사용하되 `review_status=revise`로 작성하고, Notebook은 이를 `draft-deck.json`으로 저장한다.

### 6.3 Content Reviewer

**답해야 하는 질문:** 작성된 슬라이드가 원문과 승인 범위를 지키면서 화면만으로 의미가 완성되는가?

- **받는 것**: 앞 Task의 `DraftDeck`, `ApprovedStoryline`, `SourceMap`
- **검사하는 것**: 출처 연결, 주장·관계·한정어 보존, 화면의 논리 완결성, 노트 배치, metadata/schema 전용 장 여부, 컴포넌트 적합성
- **만드는 것**: `ReviewedDeck`
- **다음 사용처**: Notebook의 출처·승인 범위 검사를 거친 뒤 React Renderer가 읽는다.
- **하지 않는 일**: claim 이동, 의미 단위 병합, 순서 변경처럼 사용자 승인 범위를 바꾸지 않는다.

카피 수정만으로 해결할 수 있으면 직접 교정하고 `review_status=pass`를 반환한다. 의미 구조를 바꿔야 하면 수정하지 않고 `review_status=needs_reapproval`과 이유를 반환한다.

Content Reviewer가 별도의 `ReviewReport` 객체를 출력하는 것은 아니다. Notebook이 `ReviewedDeck.review_status`와 `review_issues`를 이용해 `content-review-report.json`을 만든다.

### HTML Builder Agent를 두지 않는 이유

Production Crew의 최종 산출물은 HTML이 아니라 `ReviewedDeck` JSON이다. 화면 생성까지 LLM에 맡기면 디자인 시스템과 용량 규칙을 우회할 수 있으므로 React Renderer만 HTML을 만든다.

## 7. 하나의 의미가 전달되는 예시

다음 문장을 원문이라고 가정한다.

> 초기 고객을 대상으로 3개월간 시범 운영한 뒤, 이탈률이 10% 이하인 경우 전체 고객에게 확대한다.

### 1단계: Source Mapper

원문을 단순히 “시범 운영 후 전체 확대”로 줄이지 않는다.

- `c1`: 초기 고객을 대상으로 3개월간 시범 운영한다.
- `c2`: 이탈률이 10% 이하인 경우 전체 고객에게 확대한다.
- 한정어: `초기 고객`, `3개월`, `10% 이하`, `조건 충족 시`
- 관계: 시범 운영 이후 조건을 검사하고, 조건을 충족할 때 확대하는 순서·조건

### 2단계: Storyline Designer

`c1`과 `c2`가 하나의 실행 결정 흐름을 설명하므로 같은 `StorylineUnit`으로 묶는다. 화면에 둘 내용과 노트로 보낼 보충 설명을 구분하고, 이 묶음과 순서를 사용자에게 승인받는다.

### 3단계: Slide Brief Designer

승인된 의미가 단계와 조건의 흐름이므로 `flow` 관계와 `FlowDiagram` 또는 `StepFlow` 계열 표현을 선택한다. 내용이 용량 안에 들어오면 하나의 슬라이드로 유지한다.

### 4단계: Content Writer

화면에 “시범 운영 후 전체 확대”만 쓰지 않고 다음 조건이 보이게 작성한다.

- 시범 운영: 초기 고객 대상, 3개월
- 확대 조건: 이탈률 10% 이하
- 다음 단계: 조건 충족 시 전체 고객으로 확대

각 문구는 `c1` 또는 `c2`를 참조한다.

### 5단계: Content Reviewer와 코드 검증

Reviewer는 대상·기간·기준이 빠지거나 “확대한다”가 무조건적인 결론으로 강해지지 않았는지 확인한다. 이후 Notebook은 최종 Deck에서 `c1`, `c2`가 사용됐는지와 승인된 의미 단위 밖의 claim이 섞이지 않았는지를 다시 검사한다.

이처럼 “모든 의미 claim이 화면 또는 발표자 노트에 도달한다”는 규칙은 주장만 넣으라는 뜻이 아니다. 발표에 필요한 근거·배경·사례·조건도 의미 단위로 보존하되, 화면과 노트 중 적절한 위치에 배치한다는 뜻이다.

## 8. 실제 실행 시퀀스

```mermaid
sequenceDiagram
    actor User
    participant NB as Notebook
    participant P as Planning Crew
    participant SV as Schema Validator
    participant FS as Run Artifacts
    participant C as Production Crew
    participant RR as React Renderer
    participant QA as Browser QA

    User->>NB: 보고서·발표 조건 입력
    NB->>P: report, audience, duration, mode, goal
    P->>SV: PresentationPlan · SourceMap · StorylineProposal
    SV->>FS: 기획 JSON 저장
    NB-->>User: 흐름·claim·예상 장수 표시
    User->>NB: 승인 또는 수정 요청
    NB->>FS: ApprovedStoryline 또는 수정 요청 저장
    NB->>C: 승인본 · SourceMap · Catalog · 실행 정보
    C->>SV: SlideBriefDeck · DraftDeck · ReviewedDeck
    SV->>FS: 제작 JSON · 콘텐츠 검토 보고서 저장
    SV->>RR: ReviewedDeck JSON
    RR->>QA: 정적 HTML
    QA->>FS: HTML · Notes · RenderReport
    NB-->>User: 최종 미리보기와 피드백
```

스키마 검증은 Agent와 별도의 LLM 역할이 아니라 Python 코드가 수행한다. React Renderer와 Browser QA도 Crew Agent가 아니라 결정론적 실행 도구다.

## 9. 현재 실행 상태

```mermaid
stateDiagram-v2
    [*] --> PLANNING
    PLANNING --> AWAITING_APPROVAL: 기획 결과 저장
    AWAITING_APPROVAL --> PLANNING: 수정 요청 저장
    AWAITING_APPROVAL --> APPROVED: 사용자 승인
    APPROVED --> PRODUCING: Production Crew 시작
    PRODUCING --> NEEDS_REAPPROVAL: 의미 구조 변경 필요
    PRODUCING --> RENDERING: 콘텐츠 검증 통과
    RENDERING --> COMPLETE: React·Browser QA 통과
    COMPLETE --> [*]
```

현재 상태 전이에는 다음 한계가 있다.

- 수정 요청 저장 후 Storyline Designer 재실행은 수동이다.
- `NEEDS_REAPPROVAL` 이후 재기획·재승인 연결은 자동화되어 있지 않다.
- 렌더링 또는 Browser QA가 실패하면 오류를 발생시키며 Production Crew로 자동 복귀하지 않는다.
- `DRAFT`, `CONTENT_VALIDATION`, `RENDER_VALIDATION`, `FAILED`는 `RunManifest` 스키마의 허용 상태지만 현재 노트북은 해당 상태를 기록하지 않는다.

검증 실패 원인에 따라 적절한 Agent로 자동 복귀하고 상태를 세분화하는 것은 **향후 자동화 목표**다.

## 10. 공통 계약과 추적 규칙

`schemas/presentation-pipeline.schema.json`은 현재 다음 주요 타입을 정의한다.

- `PresentationRequest`, `PresentationPlan`
- `Claim`, `Relation`, `SourceMap`
- `StorylineUnit`, `StorylineProposal`, `ApprovedStoryline`
- `SlideBrief`, `SlideBriefDeck`
- `DeckSlide`, `ReviewedDeck`
- `RenderReport`, `RunManifest`

`DraftDeck`과 `ContentReviewReport`는 별도 JSON Schema 타입으로 정의되어 있지 않다.

공통 규칙은 다음과 같다.

- 최상위 전달 객체는 필요한 경우 `schema_version`을 가진다. 모든 하위 객체가 개별적으로 갖는 것은 아니다.
- 스키마가 `additionalProperties: false`로 선언한 객체는 알 수 없는 필드를 허용하지 않는다.
- 화면 본문과 발표자 노트는 `source_claim_ids`로 원문 의미를 참조한다.
- 승인본은 proposal 버전, SHA-256 해시, 승인 시간을 가진다.
- 기계적으로 분할된 슬라이드는 동일한 `storyline_unit_id`를 유지한다.
- 최종 Deck은 `metadata/schema`를 제외한 의미 claim을 화면 또는 발표자 노트에서 한 번 이상 사용해야 한다.
- 슬라이드는 자신에게 승인된 `StorylineUnit` 범위 밖의 claim을 사용할 수 없다.

Python의 Pydantic 모델이 Agent의 구조화 출력을 먼저 제한하고, 저장 전후의 JSON Schema와 추가 Python 검증이 ID 연속성, 커버리지, 승인 범위, 승인 해시를 확인한다.

## 11. 실패 처리: 현재와 목표

| 실패 상황 | 현재 처리 | 향후 자동화 목표 |
|---|---|---|
| Agent가 Pydantic 구조 출력을 만들지 못함 | Task의 `max_retries=2` 범위에서 재시도 후 오류 | 실패 원인과 재시도 횟수를 Manifest에 기록 |
| 명시적 JSON Schema 검사 실패 | 예외를 발생시키고 실행 중단 | 해당 Agent에 검증 오류를 전달해 제한 재생성 |
| 스토리라인에서 의미 claim 누락 | 저장 전 Python 검증에서 중단 | Storyline Designer 자동 재실행 |
| 출처 없음·한정어 왜곡·카피 문제 | Content Reviewer가 승인 범위 안에서 직접 교정 | 반복 실패 시 Content Writer로 피드백 복귀 |
| claim 이동·순서 변경·의미 단위 병합 필요 | `NEEDS_REAPPROVAL`로 기록하고 중단 | 수정 요청과 재승인 흐름 자동 연결 |
| 컴포넌트 용량 초과 예상 | Slide Brief Designer에게 같은 의미 단위 안에서 분할하도록 지시 | 결정론적 용량 오류를 Brief 재설계 입력으로 연결 |
| 실제 오버플로·겹침 | React 또는 Browser QA 오류로 중단 | Slide Brief Designer로 자동 복귀 |

현재는 모든 실패에 대해 별도의 오류 Artifact가 만들어지는 것은 아니다. 중단 시점 이전에 저장된 실행 파일과 Manifest 상태를 이용해 원인을 확인한다.

## 12. Artifact

```text
output/runs/{run_id}/
├── run-manifest.json
├── presentation-plan.json
├── source-map.json
├── storyline-proposal.v1.json
├── approved-storyline.v1.json
├── slide-brief-deck.json
├── draft-deck.json
├── reviewed-deck.json
├── content-review-report.json
├── render-report.json
├── index.html
└── notes.md
```

| 파일 | 생성 주체 | 용도 |
|---|---|---|
| `run-manifest.json` | Notebook | 실행 ID, 상태, 모델·프롬프트 버전, 시간, 생성 파일 목록 기록 |
| `presentation-plan.json` | Presentation Planner | 문서 유형, 전달 전략, 권장 장수 기록 |
| `source-map.json` | Source Mapper | 원문 의미·위치·한정어·관계의 기준 데이터 |
| `storyline-proposal.vN.json` | Storyline Designer | 승인 전 의미 단위와 발표 순서 |
| `approved-storyline.vN.json` | Notebook·사용자 승인 | 승인 해시가 포함된 제작 기준 |
| `slide-brief-deck.json` | Slide Brief Designer | 슬라이드별 관계 패턴과 컴포넌트 설계 |
| `draft-deck.json` | Content Writer | 검토 전 화면 카피와 발표자 노트 |
| `reviewed-deck.json` | Content Reviewer | React Renderer가 읽는 최종 Deck JSON |
| `content-review-report.json` | Notebook | 최종 검토 상태와 이슈 요약 |
| `render-report.json` | Browser QA | 렌더링·화면 검사 결과 |
| `index.html` | React Renderer | 최종 정적 발표 화면 |
| `notes.md` | React Renderer | 슬라이드별 발표자 노트 |

새 실행은 타임스탬프가 포함된 `run_id` 폴더를 `exist_ok=False`로 생성하므로 기존 실행 폴더를 재사용하지 않는다. 다만 같은 실행 폴더에서 파일 저장 셀을 다시 실행하면 동일한 파일명이 덮어써질 수 있다.

현재 Manifest는 모델, 스키마·프롬프트 버전, 실행 상태, 시작·완료 시간, Artifact 파일명을 기록한다. 단계별 재시도 횟수와 승인 버전 전용 필드는 아직 기록하지 않는다. API Key는 저장하지 않는다.
