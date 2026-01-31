# 변경 이력 (Changelog)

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
