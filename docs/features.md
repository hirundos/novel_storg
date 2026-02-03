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
- **기능**:
  - React Flow 기반 그래프 시각화
  - 캐릭터를 노드로, 관계를 화살표 선으로 표현
  - 드래그 앤 드롭으로 노드 위치 조정
  - 관계 유형별 색상 구분 (가족, 친구, 연인, 적대 등)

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

### ④ 타임라인(연대기) 기능 (Chronology)
작중 시간 축 기반 사건 배치. 설정 오류 방지 및 떡밥 관리 지원.
 단순히 회차 구분이 아니라, '작중 시간'을 축으로 사건을 배치하는 기능. (예: [X년 X월] 주인공 탄생 -> [X+15년] 아카데미 입학)
효과: 설정 오류(타임 패러독스)를 방지하고 떡밥 회수 타이밍을 조절할 수 있습니다.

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

