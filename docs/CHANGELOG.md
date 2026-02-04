# 변경 이력 (Changelog)

## [2026-02-04] 스토리룸 UI 전면 개편 및 에피소드 관리

### 추가된 기능
- **이머시브 에디터 (Immersive Editor)**: 집필에 온전히 집중할 수 있는 720px 중앙 정렬 페이퍼 카드 레이아웃
- **에피소드 시스템**: 
  - 다중 에피소드(화차) 생성 및 관리 기능 
  - 드롭다운 방식의 빠른 에피소드 전환
  - 실시간 자동 저장 (Auto-save) 및 드래프트 상태 관리
- **AI 어시스턴트 고도화**:
  - **AI 패널 UI 개편**: 베이지색 테마 및 직관적인 액션 칩(리라이트, 설정 묘사 등) 도입
  - **미니멀 커맨드바**: 평소에는 숨겨져 있다가 필요할 때만 확장되는 하단 AI 프롬프트 바

### 디자인 시스템 변경 (Story Room)
- **Visual Concept**: "배경은 존재를 지우고, 에디터만 물리적 실체를 가진다"
- **Typography**: 
  - 본문 가독성을 위한 2배 줄간격 및 장평 조정
  - 첫 글자 드롭캡(Drop Cap) 스타일링으로 문학적 감성 강화
  - 제목/부제목 및 플레이스홀더 타이포그래피 개선
- **Color Palette**: 
  - 배경: `#FAFAF7` (Warm Off-white)
  - 에디터: White Paper with Soft Shadow
  - AI 포인트 컬러: Teal (`#408578`) & Amber

### 파일 변경
#### 신규 파일
- `src/actions/chapter-actions.ts`: 챕터 CRUD 및 자동 저장 서버 액션

#### 수정된 파일
- `src/components/editor/FocusLayout.tsx`: 챕터 상태 관리 및 레이아웃 구조 개편
- `src/components/editor/TiptapEditor.tsx`: 720px 고정너비, 타이포그래피 스타일, 드롭캡 추가
- `src/components/editor/AICommandBar.tsx`: 미니멀 UI 및 자동 확장/축소 로직 적용
- `src/components/editor/ContextHeader.tsx`: 에피소드 네비게이션(드롭다운) 추가
- `src/components/editor/AIPanel.tsx`: 베이지 테마 및 챗 UI 개선

---

## [2026-02-03] 인물 관계도 시각화 및 UX 고도화

### 추가된 기능
- **인물 관계도 (Relationship Map)**: React Flow를 활용한 캐릭터 간 관계 시각화
- **지능형 엣지 핸들링**: 노드 간의 상대적 위치에 따라 자동으로 최적의 핸들(상/하/좌/우)을 선택하여 연결
- **커스텀 관계 표시**: 단방향, 양방향 관계 구분 및 관계 유형별 전용 색상 적용
- **관계 관리 인터페이스**: 그래프 상에서 엣지 클릭을 통한 직접 수정/삭제 기능 (Context Menu)
- **범례(Legend) 시스템**: 관계 유형별 색상 및 양방향 표시 안내 추가

### 기술적 개선 사항
- **SVG Overlay 화살표**: React Flow의 기본 마커 대신 사용자 정의 SVG 화살표를 Overlay 방식으로 구현하여 가시성 및 색상 일관성 확보
- **커스텀 노드 (`CharacterNode`)**: 4방향 핸들을 갖춘 전용 노드 컴포넌트 구현으로 정밀한 연결 제어
- **오프셋 베지어 곡선**: 동일한 캐릭터 간 여러 관계가 있을 경우 겹치지 않도록 커스텀 곡선(`OffsetEdge`) 로직 적용
- **반응형 상태 관리**: 인물 정보나 관계 변경 시 수동 새로고침 없이 그래프에 즉시 반영되도록 `useEffect` 및 `useNodesState`, `useEdgesState` 최적화

### 파일 변경
#### 신규 파일
- `src/app/works/[id]/relationships/relationship-map.tsx`: 메인 시각화 컴포넌트
- `src/app/works/[id]/relationships/CharacterNode.tsx`: 4방향 핸들 커스텀 노드
- `src/app/works/[id]/relationships/OffsetEdge.tsx`: 커스텀 곡선 및 화살표 렌더링 엣지
- `src/app/works/[id]/relationships/relationship-map.module.css`: 관계도 전용 스타일링

#### 수정된 파일
- `src/app/works/[id]/relationships/page.tsx`: 데이터 페칭 및 관계도 페이지 레이아웃
- `src/actions/relationship-actions.ts`: 관계 삭제 및 CRUD 서버 액션 보강

---

## [2026-02-02] UI/UX 개선 - Notebook Aesthetic

### 추가된 기능
- **한글 타이포그래피 개선**: Pretendard (Sans-serif)와 Noto Serif KR (Serif) 웹폰트 적용
- **모노크롬 컬러 시스템**: Jet Black (#1A1A1A) Primary, Warm Grey (#8C8C8C) Secondary 도입
- **조화로운 경고 색상**: Deep Wine (#722F37) Destructive 색상으로 삭제/로그아웃 버튼 통일
- **카테고리 필터 칩**: 세계관 규칙 라이브러리에 카테고리별 필터링 기능 추가
- **그리드 레이아웃**: 인물 목록과 스토리 아크 목록을 반응형 그리드로 개선

### 디자인 시스템 변경
#### 타이포그래피
- **Sans-serif**: Inter → **Pretendard** (한글 가독성 향상)
- **Serif**: Ibarra Real Nova + **Noto Serif KR** (한글 제목 품질 개선)
- **Label 스타일**: `.notebook-label` 클래스 추가 (Small-caps, Letter-spacing)

#### 컬러 팔레트
- `--primary`: #2b7cee (Digital Blue) → **#1A1A1A** (Jet Black)
- `--secondary`: **#8C8C8C** (Warm Grey) 신규 추가
- `--destructive`: **#722F37** (Deep Wine) 신규 추가

### 파일 변경
#### 수정된 파일
- `src/app/globals.css`: 폰트 import, CSS 변수 업데이트
- `src/app/page.module.css`: Primary 색상 변수 적용
- `src/app/works/new/page.module.css`: Primary 색상 변수 적용
- `src/app/works/[id]/characters/page.tsx`: Grid 레이아웃, Paper-card 스타일, FAB 적용
- `src/app/works/[id]/arcs/page.tsx`: Grid 레이아웃, 모노크롬 태그, FAB 적용
- `src/app/works/[id]/rules/page.tsx`: 카테고리 필터 칩 추가
- `src/components/DynamicFields.tsx`: `.notebook-label` 클래스 적용
- `src/app/works/[id]/characters/character-form.tsx`: Destructive 색상 적용
- `src/app/works/[id]/rules/rule-form.tsx`: Destructive 색상 적용
- `src/app/works/[id]/arcs/arc-form.tsx`: Destructive 색상 적용
- `src/app/works/[id]/arcs/[arcId]/chapter-plotter.tsx`: Destructive 색상 적용
- `src/components/LogoutButton.tsx`: Destructive 색상 적용

#### 신규 파일
- `src/app/works/[id]/delete-work-button.tsx`: 작품 삭제 버튼 컴포넌트

### 디자인 철학
이번 업데이트는 "Professional Writer's Notebook" 컨셉을 완성하기 위한 것으로:
- 시스템 폰트 대신 프리미엄 한글 웹폰트 사용
- 디지털 블루 대신 잉크와 종이를 연상시키는 모노크롬 팔레트
- 쨍한 빨강 대신 차분한 와인 톤으로 경고 표현
- 일관된 Paper-card 스타일과 FAB 패턴으로 UI 통일

### 인터랙션 디자인 시스템
#### CSS 유틸리티 클래스
- `.btn`, `.btn-primary`, `.btn-secondary`, `.btn-destructive`: 버튼 스타일링
- `.fab`: 플로팅 액션 버튼 (hover 시 lift + scale 효과)
- `.empty-state`, `.empty-state-icon`, `.empty-state-title`, `.empty-state-description`: 빈 상태 UI
- `.skeleton`: 로딩 플레이스홀더 애니메이션
- `.tab-nav`, `.tab-item`, `.tab-item.active`: 탭 네비게이션

#### 인터랙션 효과
- `.paper-card:hover`: translateY(-4px) + 그림자 확장
- 버튼 hover 상태: lift 효과 + 그림자 추가

#### 신규 컴포넌트
- `src/components/Skeleton.tsx`: 재사용 가능한 Skeleton 로딩 컴포넌트
  - `Skeleton`: 기본 플레이스홀더
  - `SkeletonCard`: 카드형 로딩
  - `SkeletonList`: 리스트형 로딩
  - `SkeletonText`: 텍스트형 로딩

#### 테스트 추가
- `src/components/Skeleton.test.tsx`: 10개 테스트 케이스 (모두 통과)

---

## [2026-01-31] 테스트 환경 구축

### 추가된 기능
- **테스트 프레임워크 설정**: Jest + React Testing Library
- **테스트 커버리지**: 24개 테스트 작성 및 통과

### 테스트 파일
#### 신규 파일
- `jest.config.js`: Jest 설정
- `jest.setup.ts`: 테스트 환경 초기화
- `src/components/DynamicFields.test.tsx`: DynamicFields 컴포넌트 테스트 (13개)
- `src/components/Search.test.tsx`: Search 컴포넌트 테스트 (5개)
- `src/actions/template-actions.test.ts`: 템플릿 서버 액션 테스트 (6개)
- `docs/TESTING.md`: 테스트 문서

### 테스트 결과
```
Test Suites: 3 passed, 3 total
Tests:       24 passed, 24 total
Time:        ~8s
```

### 설치된 패키지
- `jest`
- `@testing-library/react`
- `@testing-library/jest-dom`
- `@testing-library/user-event`
- `jest-environment-jsdom`
- `@types/jest`
- `ts-jest`
- `ts-node`

---

## [2026-01-31] 속성 템플릿 시스템 추가

### 추가된 기능
- **속성 템플릿 시스템**: 캐릭터 및 세계관 규칙의 반복 입력을 줄이기 위한 템플릿 저장/불러오기 기능

### 데이터베이스 변경
- **새 테이블**: `attribute_templates`
  - `id` (uuid, PK)
  - `work_id` (uuid, FK → works)
  - `name` (text): 템플릿 이름
  - `category` (text): traits, appearance, abilities, constraints
  - `content` (jsonb): 속성 Key-Value 쌍
  - `created_at` (timestamptz)
- **RLS 정책**: 작품 소유자만 접근 가능
- **인덱스**: (work_id, category)

### 파일 변경
#### 신규 파일
- `src/actions/template-actions.ts`: 템플릿 CRUD 서버 액션
- `docs/sql/add_attribute_templates.sql`: 마이그레이션 SQL

#### 수정된 파일
- `src/components/DynamicFields.tsx`: 템플릿 UI 추가 (템플릿 열기/저장/불러오기/삭제)
- `src/types/database.ts`: `attribute_templates` 테이블 타입 정의 추가
- `src/app/works/[id]/characters/character-form.tsx`: DynamicFields에 workId, category props 전달
- `src/app/works/[id]/rules/rule-form.tsx`: DynamicFields에 workId, category props 전달

### 문서 업데이트
- `docs/features.md`: 속성 템플릿 시스템 사용법 및 기술 명세 추가
- `README.md`: 주요 기능 목록에 템플릿 시스템 추가, 마이그레이션 안내 추가

### 사용 방법
1. Supabase SQL Editor에서 `docs/sql/add_attribute_templates.sql` 실행
2. 캐릭터/세계관 규칙 생성 시 DynamicFields 우측 상단 "템플릿 열기" 클릭
3. 현재 입력 내용을 템플릿으로 저장하거나 기존 템플릿 불러오기

### 향후 계획
- ② 인물 관계도 시각화
- ③ 위키형 하이퍼링크
- ④ 타임라인(연대기) 기능
- ⑤ 이미지 갤러리/업로드
- ⑥ 에피소드(회차) 플로터
