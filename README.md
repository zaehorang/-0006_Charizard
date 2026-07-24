# -0006_Charizard

![리자몽](https://static.wikia.nocookie.net/pokemon/images/c/c8/%EB%A6%AC%EC%9E%90%EB%AA%BD_%EA%B3%B5%EC%8B%9D_%EC%9D%BC%EB%9F%AC%EC%8A%A4%ED%8A%B8.png/revision/latest?cb=20170404233220&path-prefix=ko)

보고서 원문을 출처 추적 가능한 구조화 데이터로 바꾸고, 사람의 스토리라인 승인 후 React 디자인 시스템으로 HTML 발표자료를 만드는 실습 프로젝트입니다.

## 설계 문서

- [파이프라인 방향성과 품질 기준](docs/presentation-pipeline-spec.md)
- [Crew·Agent·레이어 아키텍처](docs/presentation-pipeline-architecture.md)
- [Agent 프롬프트 명세와 예시](docs/agent-prompt-spec.md)

## 주요 구성

- `Charizard.ipynb`: 입력, Crew 실행, 승인, 렌더링 미리보기
- `schemas/presentation-pipeline.schema.json`: Python과 TypeScript가 공유하는 Deck 데이터 계약
- `design-system/`: 검증 가능한 React 슬라이드 컴포넌트와 HTML 렌더러
- `output/runs/`: 실행별 제안·승인·Deck·검증 산출물

## 검증

```bash
.venv/bin/python scripts/validate_pipeline_contract.py
cd design-system
npm run validate
npm run typecheck
npm test
npm run test:overflow
```
