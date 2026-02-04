# Novel Storg - 프로젝트 개요

> **작성일**: 2026-01-25  
> **목적**: 웹소설 작가를 위한 설정 관리 시스템

---

## 📢 최근 업데이트 (2026-01-25)

### 한국어 UI 로컬라이제이션
- 전체 인터페이스를 한국어로 번역
- 웹소설 작가들이 자주 사용하는 용어 채택
  - "서재" (작품 목록)
  - "등장인물" (캐릭터)
  - "세계관 설정" (월드 룰)
  - "스토리 아크" (플롯 라인)

### UI 테마 개선
- **베이지 배경** (`#F9F9F7`)으로 눈의 피로도 감소
- 테두리 대비 강화 (`--border-color: #D0D0D0`)
- 탭 네비게이션에 hover 효과 추가 (회색 하이라이트)
- 다크모드 제거 (Light Mode 전용)

### 새로운 기능
- **스토리 아크 관리**: 플롯 라인별 시작/종료 회차 및 줄거리 요약
- **프로필 자동 생성**: `ensureProfile()` 헬퍼로 FK 오류 방지
- **ActiveLink 표시**: 현재 활성화된 탭을 시각적으로 강조
- **속성 템플릿 시스템** (2026-01-31): 캐릭터 특성/외형/능력을 템플릿으로 저장/재사용
- **인물 관계도 시각화** (2026-02-03): React Flow 기반 그래프로 캐릭터 관계를 시각화

---

## 1. 프로젝트 소개

### 1.1 목적 (MVP)
웹소설 작가를 위한 **설정 관리 웹 애플리케이션**. AI가 글을 대신 쓰는 것이 아니라, **작가의 설정을 안전하게 저장하고 검색**할 수 있도록 지원합니다.

### 1.2 핵심 가치
- ✅ 캐릭터, 세계관, 스토리 아크를 한곳에 저장
- ✅ 연재가 길어져도 설정을 잊지 않고 검색 가능
- ✅ "이곳에 적어두면 안전하다"는 신뢰감 제공

### 1.3 MVP 범위 밖
- ❌ AI 글 생성
- ❌ 설정 충돌 자동 검출
- ❌ 협업 기능
- ❌ 버전 히스토리 시각화

---

## 2. 기술 스택

### 프론트엔드
- **Next.js 16.1.4** (App Router)
- **TypeScript 5**
- **CSS Modules** (Light Mode 전용 베이지 테마)
- **Lucide React** (아이콘)

### 백엔드
- **Supabase** (BaaS)
  - PostgreSQL 데이터베이스
  - Email/Password 인증
  - Row Level Security (RLS)

---

## 3. 빠른 시작

### 설치 및 실행
```bash
# 1. 의존성 설치
npm install

# 2. 환경 변수 설정
cp .env.local.example .env.local
# .env.local에 Supabase URL과 ANON KEY 입력

# 3. Supabase 설정
# docs/SUPABASE_SETUP.md 참조

# 4. 개발 서버 실행
npm run dev
```

### 주요 경로
```
/                       # 작품 목록 (서재)
/login                  # 로그인
/signup                 # 회원가입
/works/new              # 새 작품 생성
/works/[id]             # 작품 상세
  ├── /                 # 작품 개요
  ├── /characters       # 등장인물 관리
  ├── /rules            # 세계관 설정
  └── /arcs             # 스토리 아크
```

---

## 4. 아키텍처 개요

### 데이터 모델
```
auth.users (Supabase Auth)
  ↓
profiles (사용자 프로필)
  ↓
works (작품)
  ├── characters (등장인물)
  ├── world_rules (세계관 규칙)
  ├── story_arcs (스토리 아크)
  ├── relationships (캐릭터 관계)
  ├── attribute_templates (속성 템플릿)
  └── chapters (회차, 향후 확장)
```

**자세한 내용**: [database.md](./database.md)

### 주요 컴포넌트
- **DynamicFields**: Key-Value 쌍 자유 입력 (JSONB 필드용)
- **Search**: 디바운싱 + URL 쿼리 기반 검색
- **WorkNav**: 탭 네비게이션 (클라이언트 컴포넌트)

**자세한 내용**: [features.md](./features.md)

### 보안
- **RLS (Row Level Security)**: 사용자는 자신의 데이터만 접근
- **쿠키 기반 세션**: `@supabase/ssr`
- **프로필 자동 생성**: 회원가입 시 트리거 + `ensureProfile()` 헬퍼

**자세한 내용**: [database.md#row-level-security](./database.md)

---

## 5. 설계 철학

| 원칙 | 설명 |
|------|------|
| **설정 데이터 = 핵심 자산** | 모든 설정은 Source of Truth |
| **입력 형식 자유도** | JSONB로 유연한 데이터 구조 지원 |
| **수정 용이성** | 저장 실패 불안 제거 |
| **가벼운 UX** | 노션보다 빠른 사용자 경험 |
| **웹 기반** | 설치 불필요 |

---

## 6. 프로젝트 구조

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/
│   │   ├── login/
│   │   └── signup/
│   ├── works/
│   │   ├── new/
│   │   └── [id]/
│   │       ├── characters/
│   │       ├── relationships/  # ✨ 인물 관계도
│   │       ├── rules/
│   │       ├── arcs/       # ✨ 스토리 아크
│   │       └── work-nav.tsx
│   ├── page.tsx            # 메인 페이지 (서재)
│   └── globals.css         # 베이지 테마
├── components/
│   ├── DynamicFields.tsx
│   ├── Search.tsx
│   └── LogoutButton.tsx
└── lib/
    ├── supabase-client.ts
    ├── supabase-server.ts
    └── auth-helpers.ts     # ✨ ensureProfile 헬퍼
```

---

## 7. 개발 가이드

### 코드 작성 규칙
```typescript
// Server Action
'use server'
import { createClient } from '@/lib/supabase-server'

// Client Component
'use client'
import { createClient } from '@/lib/supabase-client'
```

### 스타일링
```css
/* CSS 변수 사용 */
:root {
  --background: #F9F9F7;     /* 베이지 */
  --foreground: #171717;     /* 검정 */
  --border-color: #D0D0D0;   /* 테두리 */
}
```

**자세한 내용**: [development.md](./development.md)

---

## 8. 문서 링크

### 필수 문서
- **[Supabase 설정 가이드](./SUPABASE_SETUP.md)**: 데이터베이스 및 RLS 설정
- **[데이터베이스 아키텍처](./database.md)**: ERD, 스키마, RLS 정책
- **[개발 가이드](./development.md)**: 환경 설정, 코드 규칙, 트러블슈팅
- **[기능 상세](./features.md)**: 컴포넌트 사용법, API

### 참고 문서
- **[v0.md](./v0.md)**: 초기 제품 스펙

---

## 9. 향후 계획

### 구현 예정 (우선순위 순)
1. **버전 히스토리**: 설정 변경 이력 추적
2. **RAG 기반 검색**: 의미 기반 설정 검색
3. **AI 글쓰기 보조**: 설정 기반 대화문/장면 생성
4. **협업 기능**: 여러 작가가 함께 작품 관리

---

## 10. 메타데이터

| 항목 | 값 |
|------|-----|
| **버전** | 0.1.0 (MVP) |
| **Node.js** | 20+ |
| **라이선스** | MIT |
| **배포 플랫폼** | Vercel (권장) |
| **저장소** | https://github.com/hirundos/novel_storg |

---

**문서 끝**

> 추가 질문이나 이슈는 GitHub Issues 또는 프로젝트 관리자에게 문의하세요.

## 11. 구현 완료 기능

### ✅ 속성 템플릿 시스템 (2026-01-31)
- **목적**: 반복 입력되는 캐릭터 속성을 템플릿으로 저장하여 재사용
- **적용 범위**: 특성(traits), 외형(appearance), 능력(abilities), 제약사항(constraints)
- **주요 파일**: 
  - `src/actions/template-actions.ts` (서버 액션)
  - `src/components/DynamicFields.tsx` (UI)
  - `docs/sql/add_attribute_templates.sql` (마이그레이션)
- **상세 문서**: [features.md#속성-템플릿-시스템](./features.md)
### ✅ 인물 관계도 시각화 (2026-02-03)
- **목적**: 캐릭터 간의 복잡한 관계를 한눈에 파악하고 직관적으로 관리
- **핵심 기능**:
  - React Flow 기반 인터랙티브 그래프 (노드 드래그, 줌, 핏뷰)
  - 노드 위치에 따른 상대적 핸들 바인딩 (상/하/좌/우 지능형 선택)
  - SVG Overlay 방식을 통한 고품질 화살표 및 관계 유형별 색상 적용
  - 엣지 컨텍스트 메뉴를 통한 즉각적인 관계 수정 및 삭제
- **주요 파일**: 
  - `src/app/works/[id]/relationships/relationship-map.tsx` (메인 UI)
  - `src/app/works/[id]/relationships/OffsetEdge.tsx` (커스텀 엣지 로직)
  - `src/app/works/[id]/relationships/CharacterNode.tsx` (핸들 최적화 노드)
- **상세 문서**: [features.md#인물-관계도-시각화](./features.md)
