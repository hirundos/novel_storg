# Feature Documentation

> 주요 기능 구현 상세 및 컴포넌트 사용 가이드

## 작품 관리 (Works)

### 목록 조회
- **경로**: `/` (메인 페이지)
- **파일**: `src/app/page.tsx`
- **기능**: 로그인한 사용자의 모든 작품 표시

### 작품 생성
- **경로**: `/works/new`
- **파일**: `src/app/works/new/page.tsx` + `actions.ts`
- **필드**: 제목*, 장르, 줄거리

### 작품 상세
- **경로**: `/works/[id]`  
- **파일**: `src/app/works/[id]/page.tsx`
- **레이아웃**: 탭 네비게이션 (`작품 개요`, `등장인물`, `인물 관계도`, `세계관 설정`, `스토리 아크`)

## 캐릭터 관리 (Characters)

### 목록 조회
- **경로**: `/works/[id]/characters`
- **파일**: `src/app/works/[id]/characters/page.tsx`
- **기능**:
  - 검색 (이름, 노트 기반)
  - 역할 표시
  - 카드 형태 레이아웃

### 생성/수정
- **경로**: `/works/[id]/characters/new`, `/works/[id]/characters/[charId]`
- **파일**: `character-form.tsx`
- **필드**:
  - 이름* (text)
  - 역할 (text) - 예: "주인공", "조력자", "빌런"
  - 노트 (textarea)
  - 특성 (JSONB, DynamicFields)
  - 외형 (JSONB, DynamicFields)
  - 능력/기술 (JSONB, DynamicFields)

### Server Actions
- `upsertCharacter(formData)`: 생성/수정 통합
- `deleteCharacter(workId, charId)`: 삭제

## 세계관 규칙 (World Rules)

### 목록 조회
- **경로**: `/works/[id]/rules`
- **파일**: `src/app/works/[id]/rules/page.tsx`
- **기능**: 카테고리별 검색 지원

### 생성/수정
- **경로**: `/works/[id]/rules/new`, `/works/[id]/rules/[ruleId]`
- **파일**: `rule-form.tsx`
- **필드**:
  - 카테고리* (text) - 예: "마법", "물리 법칙", "법률"
  - 규칙 내용* (textarea)
  - 제약사항/한계 (JSONB, DynamicFields)

### Server Actions
- `upsertRule(formData)`: 생성/수정 통합
- `deleteRule(workId, ruleId)`: 삭제

## 스토리 아크 (Story Arcs)

### 목록 조회
- **경로**: `/works/[id]/arcs`
- **파일**: `src/app/works/[id]/arcs/page.tsx`
- **기능**: 시작 회차 순으로 정렬

### 생성/수정
- **경로**: `/works/[id]/arcs/new`, `/works/[id]/arcs/[arcId]`
- **파일**: `arc-form.tsx`
- **필드**:
  - 아크 제목* (text) - 예: "발단", "왕도 진입편"
  - 시작 회차 (number)
  - 종료 회차 (number)
  - 줄거리 요약 (textarea)

### Server Actions
- `upsertArc(formData)`: 생성/수정 통합
- `deleteArc(workId, arcId)`: 삭제

## 인물 관계도 (Relationships)

### 관계도 조회
- **경로**: `/works/[id]/relationships`
- **파일**: `src/app/works/[id]/relationships/page.tsx`
- **핵심 기술**:
  - **React Flow (XYFlow)**: 고성능 그래프 시각화 라이브러리 활용
  - **지능형 핸들링**: 노드 간 상대 위치(dx, dy)를 계산하여 상/하/좌/우 중 최적의 연결포인트를 자동 선택
  - **SVG Overlay Arrow**: React Flow 기본 마커의 제한된 품질을 극복하기 위해 `EdgeLabelRenderer` 상에 직접 SVG 화살표 구현
  - **오프셋 베지어 곡선**: 동일 인물 간 여러 관계가 존재할 경우 법선 벡터 기반의 오프셋을 적용하여 중첩 방지

### 주요 기능
- **동적 시각화**: 캐릭터를 노드로, 관계를 방향성 화살표로 표현
- **인터랙티브 레이아웃**: 드래그 앤 드롭으로 캐릭터 배치 수정 및 자동 위치 갱신
- **관계 유형별 최적화**: 
  - 유형별 전용 색상 (가족: 보라, 친구: 파랑, 연인: 분홍, 적대: 빨강 등)
  - 단방향/양방향 자동 감지 및 화살표 스타일링
- **직관적 관리**: 관계(엣지) 클릭 시 나타나는 컨텍스트 메뉴를 통해 즉시 수정/삭제 가능
- **반응형 업데이트**: 캐릭터 정보나 관계 수정 시 실시간으로 그래프 상태 업데이트

### 관계 추가/수정
- **파일**: `relationship-form.tsx`
- **필드**:
  - 인물 1* (select) - from_character
  - 인물 2* (select) - to_character
  - 관계 유형 (select) - 가족, 친구, 연인, 적대, 동료, 스승, 제자, 라이벌, 기타
  - 메모 (textarea)

### Server Actions
**파일**: `src/actions/relationship-actions.ts`
- `getRelationships(workId)`: 관계 목록 조회 (캐릭터 이름 포함)
- `upsertRelationship(formData)`: 생성/수정 통합
- `deleteRelationship(workId, relationshipId)`: 삭제
+
+## 스토리 룸 (Story Room)
+
+### 개요
+작가가 집필에 온전히 집중할 수 있도록 설계된 이머시브 에디터 공간입니다. "배경은 존재를 지우고, 에디터만 물리적 실체를 가진다"는 디자인 철학 아래 구축되었습니다.
+
+### 접근 경로
+- **경로**: `/works/[id]/story-room`
+- **파일**: `src/app/works/[id]/story-room/page.tsx`, `src/components/editor/FocusLayout.tsx`
+
+### 핵심 기능
+
+#### 1. 이머시브 에디터 (Immersive Editor)
+- **구현**: `src/components/editor/TipTapEditor.tsx`
+- **특징**:
+  - **720px 페이퍼 레이아웃**: 시선 분산을 막고 글쓰기에 최적화된 중앙 정렬 카드 UI
+  - **프리미엄 타이포그래피**: 첫 글자 드롭캡(Drop Cap), 2배 줄간격, 우아한 명조체 제목
+  - **자동 저장 (Auto-save)**: 입력 멈춤 1초 후 자동으로 `chapters` 테이블에 draft 상태로 저장
+
+#### 2. 에피소드(회차) 관리 시스템
+- **구현**: `src/components/editor/ContextHeader.tsx`
+- **기능**:
+  - **빠른 전환**: 헤더의 제목 클릭 시 드롭다운 메뉴로 다른 회차로 즉시 이동
+  - **자동 생성**: "새 에피소드" 버튼 클릭 시 다음 회차 번호(제N화) 자동 부여 및 생성
+
+#### 3. AI 어시스턴트 (Dual Interface)
+- **미니멀 커맨드바** (`AICommandBar.tsx`): 
+  - 평소에는 하단에 얇은 바 형태로 대기
+  - 입력 시 확장되어 대화형 인터페이스 제공
+- **사이드 패널** (`AIPanel.tsx`):
+  - 우측에서 설정 정보(Context) 열람 및 '리라이트', '묘사 추천' 등 퀵 액션 수행
+
+### Server Actions
+**파일**: `src/actions/chapter-actions.ts`
+- `getChapters(workId)`: 작품의 모든 챕터 목록 조회 (화수 정렬)
+- `createChapter(workId)`: 다음 화차 번호를 계산하여 새 챕터 생성
+- `saveChapter(chapterId, content)`: 챕터 본문(draft_content) 비동기 저장
+- `deleteChapter(workId, chapterId)`: 챕터 삭제
+
+## 연대기 (Chronology)
+
+### 기능 개요
+작중 사건을 시간 축 기반으로 배치하여 설정 오류를 방지하고 전체 흐름을 관리하는 기능입니다. 고정된 달력 시스템 대신 자유로운 시점 기입과 수동 순서 조정을 지원합니다.
+
+### 목록 및 관리
+- **경로**: `/works/[id]/chronology`
+- **파일**: `src/app/works/[id]/chronology/page.tsx`
+- **핵심 기술**:
+  - **수동 정렬**: `order_index` 기반의 유연한 순서 관리. 상/하 이동 버튼을 통해 직관적으로 순서 변경 가능.
+  - **자유로운 시점 표현**: "제국력 15년", "주인공 탄생 3일 전" 등 작가가 원하는 대로 시각적 지표 설정.
+
+### 주요 기능
+- **타임라인 시각화**: 수직선 상에 사건들을 순서대로 배치하여 표시.
+- **사건 생성/수정**: 
+  - 시점 (display_date): 연대기 상에 표시될 시점 텍스트.
+  - 제목 (title): 사건의 핵심 제목.
+  - 설명 (description): 사건 세부 내용.
+
+### Server Actions
+**파일**: `src/actions/chronology-actions.ts`
+- `getChronologyEvents(workId)`: 정렬된 이벤트 목록 조회
+- `upsertChronologyEvent(formData)`: 이벤트 생성/수정
+- `reorderChronologyEvents(workId, items)`: 배치 순서 일괄 업데이트
+- `deleteChronologyEvent(workId, eventId)`: 삭제
+

## 공통 컴포넌트

### Search 컴포넌트
**파일**: `src/components/Search.tsx`
**용도**: URL 쿼리 파라미터 기반 검색

**사용 예**:
```typescript
<Search placeholder="인물 검색..." />
```

**구현**:
- `useSearchParams`, `useRouter` 사용
- 500ms 디바운싱 (`use-debounce`)
- URL에 `?query={term}` 추가

**서버 측 필터링**:
```typescript
if (query) {
  dbQuery = dbQuery.or(`name.ilike.%${query}%,notes.ilike.%${query}%`);
}
```

### DynamicFields 컴포넌트
**파일**: `src/components/DynamicFields.tsx`  
**용도**: Key-Value 쌍 자유 추가/삭제

**Props**:
```typescript
interface DynamicFieldsProps {
  label: string;                        // 예: "특성 (성격 등)"
  initialData: Record<string, any>;     // 기존 데이터
  onChange: (data: Record<string, string>) => void;
}
```

**사용 예**:
```typescript
const [traits, setTraits] = useState(character?.traits || {})

<DynamicFields 
  label="특성 (성격 등)" 
  initialData={traits} 
  onChange={setTraits} 
/>
```

**폼 제출 시**:
```typescript
formData.append('traits', JSON.stringify(traits))
```

### WorkNav 컴포넌트
**파일**: `src/app/works/[id]/work-nav.tsx`  
**용도**: 작품 섹션 탭 네비게이션 (클라이언트 컴포넌트)

**기능**:
- 현재 경로에 따라 active 탭 강조
- `clsx` 라이브러리로 조건부 스타일링

## 인증 시스템

### 로그인
- **파일**: `src/app/login/actions.ts`
- **함수**: `login(formData)`
- **흐름**: Email/Password → Supabase Auth → 세션 쿠키 저장 → `/` 리다이렉트

### 회원가입
- **파일**: `src/app/signup/actions.ts`
- **함수**: `signup(formData)`
- **흐름**: 
  1. Supabase Auth 가입
  2. 트리거로 `profiles` 테이블에 자동 생성
  3. `/` 리다이렉트

### 로그아웃
- **파일**: `src/components/LogoutButton.tsx`
- **함수**: 클라이언트 측 `supabase.auth.signOut()` 호출

## 속성 템플릿 시스템 (Attribute Templates)

### 개요
반복적으로 사용되는 속성 세트(예: 판타지 캐릭터의 나이, 종족, 클래스)를 템플릿으로 저장하고 재사용할 수 있는 기능입니다.

### 데이터베이스 구조
**테이블**: `attribute_templates`
- `id` (uuid): 기본 키
- `work_id` (uuid): 작품 FK
- `name` (text): 템플릿 이름 (예: "판타지 주인공 프로필")
- `category` (text): 카테고리 (traits, appearance, abilities, constraints)
- `content` (jsonb): Key-Value 쌍으로 저장된 속성 데이터
- `created_at` (timestamptz): 생성 시각

### 사용 방법

#### 1. 템플릿 저장
캐릭터 생성/수정 폼에서:
1. `DynamicFields` 컴포넌트 우측 상단의 **"템플릿 열기"** 버튼 클릭
2. 현재 입력된 속성 내용을 템플릿 이름과 함께 저장
3. 예: "판타지 주인공"이라는 이름으로 [나이: 17, 종족: 인간, 클래스: 검사] 저장

#### 2. 템플릿 불러오기
1. 템플릿 패널에서 저장된 템플릿 목록 확인
2. **"불러오기"** 버튼 클릭 시 현재 입력란이 템플릿 내용으로 대체됨
3. 불러온 후 필요에 따라 개별 수정 가능

#### 3. 적용 범위
- **캐릭터 관리**: 특성(traits), 외형(appearance), 능력/기술(abilities)
- **세계관 규칙**: 제약사항/한계(constraints)

### Server Actions
**파일**: `src/actions/template-actions.ts`

```typescript
getTemplates(workId, category)    // 템플릿 목록 조회
saveTemplate(workId, category, name, content)  // 새 템플릿 저장
deleteTemplate(templateId)         // 템플릿 삭제
```

### UI 컴포넌트
**파일**: `src/components/DynamicFields.tsx`

**Props 확장**:
```typescript
interface DynamicFieldsProps {
  label: string
  initialData: Record<string, any>
  onChange: (data: Record<string, string>) => void
  workId?: string      // 템플릿 기능 활성화 조건
  category?: string    // 템플릿 카테고리 구분
}
```

### 마이그레이션
**파일**: `docs/sql/add_attribute_templates.sql`

Supabase SQL Editor에서 실행 필요:
- `attribute_templates` 테이블 생성
- RLS 정책 설정 (작품 소유자만 접근 가능)
- 인덱스 생성 (`work_id`, `category`)

---

## 향후 추가 예정 기능 (Roadmap)

### ② 위키형 하이퍼링크 (Wiki Linking)
노트에 링크 기능을 추가할 수 있도록 하여 해당 설정 페이지로 링크. 설정 간 유기적 연결 지원.

### ⑤ 이미지 갤러리/업로드
캐릭터/장소에 이미지 첨부. 시각적 자료를 통한 창작 몰입도 향상.

### 미들웨어
- **파일**: `src/middleware.ts`
- **기능**:
  - 모든 요청에서 세션 갱신
  - 비인증 사용자 → `/login` 리다이렉트
  - 인증된 사용자가 `/login`, `/signup` 접근 시 → `/` 리다이렉트

## 보안: ensureProfile 헬퍼

**파일**: `src/lib/auth-helpers.ts`  
**목적**: Profile FK 제약 오류 방지

**사용**:
```typescript
import { ensureProfile } from '@/lib/auth-helpers'

export async function createWork(formData: FormData) {
  const supabase = await createClient()
  await ensureProfile(supabase)  // 프로필 존재 보장
  
  // ... 작품 생성 로직
}
```

## UI 테마 (2026-01-25 업데이트)

### 색상 시스템
```css
--background: #F9F9F7;     /* 베이지 배경 */
--foreground: #171717;     /* 검은 텍스트 */
--border-color: #D0D0D0;   /* 테두리 */
```

### 네비게이션 탭 스타일
- **기본**: 회색 텍스트, 투명 배경
- **Hover**: `background: #EBEBEB`
- **Active**: `background: #E0E0E0`, 굵은 폰트

### 다크 모드
현재 지원하지 않음 (명시적으로 Light Mode만 사용)

