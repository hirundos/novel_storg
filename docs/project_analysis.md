# Novel Storg - 프로젝트 분석 문서

> **작성일**: 2026-01-25  
> **목적**: 개발자가 이 문서를 통해 프로젝트의 전체 구조, 설계 철학, 기술 스택, 데이터 모델을 빠르게 이해할 수 있도록 함

---

## 📋 목차

1. [프로젝트 개요](#1-프로젝트-개요)
2. [핵심 설계 철학](#2-핵심-설계-철학)
3. [기술 스택](#3-기술-스택)
4. [프로젝트 구조](#4-프로젝트-구조)
5. [데이터베이스 아키텍처](#5-데이터베이스-아키텍처)
6. [인증 시스템](#6-인증-시스템)
7. [주요 기능 구현](#7-주요-기능-구현)
8. [보안 정책](#8-보안-정책)
9. [개발 가이드](#9-개발-가이드)
10. [확장 계획](#10-확장-계획)

---

## 1. 프로젝트 개요

### 1.1 프로젝트명
**Novel Storg** - 웹소설 창작 관리 시스템

### 1.2 제품 목적 (MVP)
웹소설 작가를 위한 **설정 관리 웹 애플리케이션**으로, AI가 글을 대신 쓰는 것이 아니라 **작가의 설정을 안전하게 저장하고 검색**할 수 있게 하는 것이 핵심입니다.

#### 핵심 가치 제안:
- ✅ 캐릭터, 세계관, 관계 설정을 한 곳에 저장
- ✅ 연재가 길어져도 설정을 잊지 않고 검색 가능
- ✅ "이곳에 적어두면 안전하다"는 신뢰감 제공
- ❌ AI 글 생성, 자동 충돌 감지, 협업 기능은 MVP 범위에서 **제외**

### 1.3 타겟 사용자
- 웹소설 작가 (개인 창작자)
- 장편 소설을 연재하는 작가
- 복잡한 세계관과 다수의 캐릭터를 관리해야 하는 작가

---

## 2. 핵심 설계 철학

### 2.1 설계 원칙

| 원칙 | 설명 |
|------|------|
| **설정 데이터 = 핵심 자산** | 모든 설정 데이터는 Source of Truth로 취급 |
| **입력 형식 자유도** | 작가에게 강제 폼을 요구하지 않음 (JSONB 활용) |
| **수정 용이성** | 저장 실패에 대한 불안이 없어야 함 |
| **가벼운 UX** | 노션보다 가볍고 빠른 사용자 경험 |
| **웹 기반** | 설치 불필요, 브라우저에서 즉시 사용 가능 |

### 2.2 MVP에서 하지 않는 것
- ❌ AI 글 생성
- ❌ 설정 충돌 자동 검출
- ❌ 버전 히스토리 시각화
- ❌ 협업 / 공유 기능
- ❌ 과도한 폼 검증

---

## 3. 기술 스택

### 3.1 프론트엔드
```json
{
  "프레임워크": "Next.js 16.1.4 (App Router)",
  "언어": "TypeScript 5",
  "React": "19.2.3",
  "스타일링": "CSS Modules",
  "아이콘": "Lucide React 0.563.0",
  "유틸리티": "clsx, use-debounce"
}
```

### 3.2 백엔드 & 인프라
```json
{
  "BaaS": "Supabase",
  "데이터베이스": "PostgreSQL (Supabase)",
  "인증": "Supabase Auth (Email/Password)",
  "세션 관리": "@supabase/ssr (쿠키 기반)",
  "보안": "Row Level Security (RLS)"
}
```

### 3.3 개발 도구
- **TypeScript**: 타입 안정성 보장
- **ESLint**: 코드 품질 관리
- **Next.js Dev Server**: 핫 리로드 지원

---

## 4. 프로젝트 구조

### 4.1 디렉토리 구조
```
novel_storg/
├── src/
│   ├── app/                          # Next.js App Router 페이지
│   │   ├── login/                    # 로그인 페이지
│   │   │   ├── page.tsx
│   │   │   ├── actions.ts            # Server Actions
│   │   │   └── login.module.css
│   │   ├── signup/                   # 회원가입 페이지
│   │   │   ├── page.tsx
│   │   │   └── actions.ts
│   │   ├── works/                    # 작품 관리
│   │   │   ├── actions.ts            # 작품 생성 Server Action
│   │   │   ├── new/                  # 새 작품 생성
│   │   │   └── [id]/                 # 작품 상세 (동적 라우팅)
│   │   │       ├── page.tsx          # 작품 개요
│   │   │       ├── layout.tsx        # 작품 레이아웃 (탭 네비게이션)
│   │   │       ├── characters/       # 캐릭터 관리
│   │   │       │   ├── page.tsx      # 캐릭터 목록
│   │   │       │   ├── actions.ts    # 캐릭터 CRUD
│   │   │       │   ├── new/          # 새 캐릭터 생성
│   │   │       │   └── [charId]/     # 캐릭터 수정
│   │   │       └── rules/            # 세계관 규칙 관리
│   │   │           ├── page.tsx
│   │   │           ├── actions.ts
│   │   │           ├── new/
│   │   │           └── [ruleId]/
│   │   ├── page.tsx                  # 메인 페이지 (작품 목록)
│   │   ├── layout.tsx                # 루트 레이아웃
│   │   └── globals.css               # 전역 스타일
│   ├── components/                   # 재사용 가능한 컴포넌트
│   │   ├── DynamicFields.tsx         # 동적 Key-Value 입력 컴포넌트
│   │   ├── LogoutButton.tsx          # 로그아웃 버튼
│   │   └── Search.tsx                # 검색 컴포넌트
│   ├── lib/                          # 유틸리티 및 설정
│   │   ├── supabase-client.ts        # 클라이언트용 Supabase 인스턴스
│   │   ├── supabase-server.ts        # 서버용 Supabase 인스턴스
│   │   └── supabase.ts               # (레거시, 미사용)
│   ├── types/                        # TypeScript 타입 정의
│   │   └── database.ts               # Supabase 데이터베이스 타입 (자동 생성)
│   └── middleware.ts                 # 인증 미들웨어
├── docs/                             # 문서
│   ├── v0.md                         # 초기 제품 스펙
│   ├── SUPABASE_SETUP.md             # Supabase 설정 가이드
│   └── project_analysis.md           # 이 문서
├── public/                           # 정적 파일
├── db.sql                            # 데이터베이스 스키마
├── .env.local                        # 환경 변수 (gitignore)
├── package.json
├── tsconfig.json
└── next.config.ts
```

### 4.2 라우팅 구조
```
/ (메인 페이지 - 작품 목록)
├── /login (로그인)
├── /signup (회원가입)
└── /works
    ├── /new (새 작품 생성)
    └── /[id] (작품 상세)
        ├── / (작품 개요)
        ├── /characters (캐릭터 목록)
        │   ├── /new (새 캐릭터)
        │   └── /[charId] (캐릭터 수정)
        └── /rules (세계관 규칙 목록)
            ├── /new (새 규칙)
            └── /[ruleId] (규칙 수정)
```

---

## 5. 데이터베이스 아키텍처

### 5.1 ERD (Entity Relationship Diagram)

```
auth.users (Supabase Auth)
    ↓ (1:1)
profiles
    ↓ (1:N)
works
    ↓ (1:N)
    ├── characters
    │   ↓ (N:N via relationships)
    │   └── relationships (캐릭터 간 관계)
    ├── world_rules
    ├── story_arcs
    │   ↓ (1:N)
    │   └── chapters
    │       ↓ (1:N)
    │       └── chapter_events
    └── rag_documents (향후 RAG 기능용)
```

### 5.2 주요 테이블 상세

#### 5.2.1 `profiles` (사용자 프로필)
```sql
id              uuid PRIMARY KEY (auth.users 참조)
email           text UNIQUE NOT NULL
display_name    text
created_at      timestamp
```
- **목적**: Supabase Auth와 연동된 사용자 추가 정보 저장
- **트리거**: 회원가입 시 자동 생성 (`handle_new_user()`)

#### 5.2.2 `works` (작품)
```sql
id              uuid PRIMARY KEY
user_id         uuid (profiles 참조)
title           text NOT NULL
genre           text
description     text
created_at      timestamp
```
- **목적**: 작가의 작품 정보 저장
- **관계**: 한 사용자는 여러 작품을 가질 수 있음 (1:N)

#### 5.2.3 `characters` (캐릭터)
```sql
id              uuid PRIMARY KEY
work_id         uuid (works 참조)
name            text NOT NULL
role            text
traits          jsonb DEFAULT '{}'        -- 성격 특성 (자유 형식)
appearance      jsonb DEFAULT '{}'        -- 외형 (자유 형식)
abilities       jsonb DEFAULT '{}'        -- 능력 (자유 형식)
first_chapter   int
notes           text
version         int DEFAULT 1
updated_at      timestamp
```
- **목적**: 작품별 캐릭터 정보 저장
- **특징**: JSONB 필드로 유연한 데이터 구조 지원
- **관계**: 한 작품은 여러 캐릭터를 가질 수 있음 (1:N)

#### 5.2.4 `world_rules` (세계관 규칙)
```sql
id              uuid PRIMARY KEY
work_id         uuid (works 참조)
category        text                      -- 마법, 정치, 물리 법칙 등
content         text NOT NULL
constraints     jsonb DEFAULT '{}'        -- 제약 조건 (자유 형식)
version         int DEFAULT 1
updated_at      timestamp
```
- **목적**: 작품의 세계관 설정 저장
- **특징**: 카테고리별 분류 가능

#### 5.2.5 `relationships` (캐릭터 관계)
```sql
id              uuid PRIMARY KEY
work_id         uuid (works 참조)
from_character  uuid (characters 참조)
to_character    uuid (characters 참조)
relation_type   text                      -- 적대, 협력, 혈연 등
notes           text
```
- **목적**: 캐릭터 간 관계 정의
- **특징**: 방향성 있는 관계 (A → B)

#### 5.2.6 `chapters` (챕터)
```sql
id              uuid PRIMARY KEY
work_id         uuid (works 참조)
arc_id          uuid (story_arcs 참조, nullable)
chapter_number  int NOT NULL
summary         text
draft_content   text
final_content   text
status          text DEFAULT 'planned'    -- planned / drafted / published
created_at      timestamp
UNIQUE (work_id, chapter_number)
```
- **목적**: 작품의 챕터 관리
- **특징**: 초안과 최종본 분리 저장

#### 5.2.7 `rag_documents` (RAG 문서, 향후 확장용)
```sql
id              uuid PRIMARY KEY
work_id         uuid (works 참조)
source_type     text NOT NULL             -- character / rule / arc / chapter
source_id       uuid NOT NULL
content         text NOT NULL
embedding       vector(1536)              -- OpenAI 임베딩
updated_at      timestamp
```
- **목적**: 향후 AI 기반 검색 및 추천 기능을 위한 벡터 저장
- **특징**: pgvector 확장 사용, IVFFlat 인덱스 적용

### 5.3 인덱스 전략
```sql
-- 작품별 빠른 조회
CREATE INDEX idx_characters_work_id ON characters(work_id);
CREATE INDEX idx_world_rules_work_id ON world_rules(work_id);
CREATE INDEX idx_chapters_work_id ON chapters(work_id);

-- 회차 이벤트 정렬
CREATE INDEX idx_chapter_events_chapter_id 
  ON chapter_events(chapter_id, event_order);

-- RAG 벡터 검색 (향후 사용)
CREATE INDEX idx_rag_embedding 
  ON rag_documents 
  USING ivfflat (embedding vector_cosine_ops) 
  WITH (lists = 100);
```

---

## 6. 인증 시스템

### 6.1 Supabase Auth 통합
- **방식**: Email/Password 기반 인증
- **세션 관리**: 쿠키 기반 (`@supabase/ssr`)
- **자동 프로필 생성**: 회원가입 시 트리거로 `profiles` 테이블에 자동 삽입

### 6.2 미들웨어 (`src/middleware.ts`)
```typescript
// 주요 기능:
1. 모든 요청에서 Supabase 세션 갱신
2. 비인증 사용자 → /login 리다이렉트
3. 인증된 사용자가 /login, /signup 접근 시 → / 리다이렉트
4. 정적 파일 제외 (이미지, CSS 등)
```

### 6.3 Server Actions
- **로그인**: `src/app/login/actions.ts` → `login()`
- **회원가입**: `src/app/signup/actions.ts` → `signup()`
- **로그아웃**: `src/components/LogoutButton.tsx` → `logout()`

### 6.4 클라이언트 vs 서버 Supabase 인스턴스
| 파일 | 용도 | 사용 위치 |
|------|------|----------|
| `supabase-client.ts` | 클라이언트 컴포넌트 | 'use client' 컴포넌트 |
| `supabase-server.ts` | 서버 컴포넌트/Actions | Server Components, Server Actions |

---

## 7. 주요 기능 구현

### 7.1 작품 관리 (Works)
- **목록 조회**: `src/app/page.tsx` (메인 페이지)
- **생성**: `src/app/works/new/page.tsx` + `actions.ts`
- **상세 보기**: `src/app/works/[id]/page.tsx`
- **레이아웃**: `src/app/works/[id]/layout.tsx` (탭 네비게이션)

### 7.2 캐릭터 관리 (Characters)
- **목록 조회**: `src/app/works/[id]/characters/page.tsx`
  - 검색 기능 (`Search` 컴포넌트)
  - 이름, 노트 기반 검색 (`ilike` 쿼리)
- **생성/수정**: `src/app/works/[id]/characters/[charId]/page.tsx`
  - `DynamicFields` 컴포넌트로 traits, appearance, abilities 입력
- **삭제**: `deleteCharacter()` Server Action
- **Upsert**: `upsertCharacter()` Server Action (생성/수정 통합)

### 7.3 세계관 규칙 (World Rules)
- **목록 조회**: `src/app/works/[id]/rules/page.tsx`
  - 카테고리별 검색 지원
- **생성/수정**: `src/app/works/[id]/rules/[ruleId]/page.tsx`
  - `DynamicFields` 컴포넌트로 constraints 입력
- **삭제**: `deleteRule()` Server Action
- **Upsert**: `upsertRule()` Server Action

### 7.4 검색 기능
- **컴포넌트**: `src/components/Search.tsx`
- **구현**: URL 쿼리 파라미터 기반 (`useSearchParams`)
- **디바운싱**: `use-debounce` 라이브러리 사용 (500ms)
- **서버 측 필터링**: Supabase `.or()` 쿼리

### 7.5 동적 필드 입력 (DynamicFields)
- **목적**: Key-Value 쌍을 자유롭게 추가/삭제
- **사용처**: 캐릭터의 traits, appearance, abilities / 규칙의 constraints
- **구현**: 
  - 클라이언트 컴포넌트 (`'use client'`)
  - 상태 관리: `useState`
  - 부모 컴포넌트로 데이터 전달: `onChange` 콜백

---

## 8. 보안 정책

### 8.1 Row Level Security (RLS)
모든 테이블에 RLS 활성화되어 있으며, 사용자는 **자신의 데이터만** 접근 가능합니다.

#### 8.1.1 `works` 테이블 정책
```sql
-- 조회: 자신의 작품만
CREATE POLICY "Users can view own works"
  ON works FOR SELECT
  USING (auth.uid() = user_id);

-- 생성: 자신의 user_id로만 생성 가능
CREATE POLICY "Users can create own works"
  ON works FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- 수정/삭제: 자신의 작품만
CREATE POLICY "Users can update own works"
  ON works FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own works"
  ON works FOR DELETE
  USING (auth.uid() = user_id);
```

#### 8.1.2 하위 테이블 정책 (characters, world_rules 등)
```sql
-- 예: characters 테이블
CREATE POLICY "Users can manage characters in own works"
  ON characters FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM works
      WHERE works.id = characters.work_id
      AND works.user_id = auth.uid()
    )
  );
```
- **원리**: `works` 테이블과 조인하여 소유권 확인
- **적용 테이블**: characters, world_rules, relationships, story_arcs, chapters, chapter_events, rag_documents

### 8.2 환경 변수 보안
- `.env.local` 파일은 `.gitignore`에 포함
- 공개 키만 사용 (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)
- 서비스 키는 사용하지 않음 (RLS로 보안 처리)

---

## 9. 개발 가이드

### 9.1 환경 설정
```bash
# 1. 의존성 설치
npm install

# 2. 환경 변수 설정
cp .env.local.example .env.local
# .env.local 파일에 Supabase URL과 ANON KEY 입력

# 3. Supabase 설정
# docs/SUPABASE_SETUP.md 참조하여 데이터베이스 스키마 및 RLS 설정

# 4. 개발 서버 실행
npm run dev
```

### 9.2 코드 작성 규칙

#### 9.2.1 Server Actions
```typescript
// 파일 상단에 'use server' 지시어 필수
'use server'

import { createClient } from '@/lib/supabase-server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function myAction(formData: FormData) {
  const supabase = await createClient()
  // ... 로직
  revalidatePath('/path')  // 캐시 무효화
  redirect('/path')        // 리다이렉트
}
```

#### 9.2.2 클라이언트 컴포넌트
```typescript
// 상태 관리나 브라우저 API 사용 시
'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase-client'

export default function MyComponent() {
  const [state, setState] = useState()
  // ...
}
```

#### 9.2.3 서버 컴포넌트 (기본)
```typescript
// 'use client' 없으면 서버 컴포넌트
import { createClient } from '@/lib/supabase-server'

export default async function MyPage() {
  const supabase = await createClient()
  const { data } = await supabase.from('table').select()
  // ...
}
```

### 9.3 타입 안정성
- `src/types/database.ts`에 Supabase 스키마 타입 정의
- Supabase CLI로 자동 생성 가능:
  ```bash
  npx supabase gen types typescript --project-id <project-id> > src/types/database.ts
  ```

### 9.4 스타일링
- **CSS Modules** 사용 (파일명: `*.module.css`)
- **전역 스타일**: `src/app/globals.css`
- **CSS 변수**: `--background`, `--foreground` 등 정의됨

---

## 10. 확장 계획

### 10.1 현재 구현되지 않은 기능 (향후 고려)

#### 10.1.1 RAG 기반 검색
- **목적**: 설정 데이터를 벡터화하여 의미 기반 검색
- **준비 상태**: `rag_documents` 테이블 및 벡터 인덱스 이미 생성됨
- **필요 작업**:
  - OpenAI API 연동
  - 설정 변경 시 자동 임베딩 생성
  - 검색 UI 구현

#### 10.1.2 AI 글쓰기 보조
- **목적**: 캐릭터 설정 기반 대화문 생성, 장면 묘사 등
- **필요 작업**:
  - LLM API 연동 (OpenAI, Claude 등)
  - 프롬프트 엔지니어링
  - 생성 결과 검토 UI

#### 10.1.3 설정 충돌 감지
- **목적**: 캐릭터 설정 간 모순 자동 검출
- **필요 작업**:
  - 규칙 엔진 구현
  - AI 기반 모순 검출

#### 10.1.4 협업 기능
- **목적**: 여러 작가가 함께 작품 관리
- **필요 작업**:
  - 권한 관리 시스템
  - 실시간 동기화 (Supabase Realtime)
  - 변경 이력 추적

#### 10.1.5 버전 히스토리
- **목적**: 설정 변경 이력 추적 및 롤백
- **준비 상태**: `version` 필드 이미 존재
- **필요 작업**:
  - 변경 이력 테이블 추가
  - 비교 및 복원 UI

### 10.2 성능 최적화 고려사항
- **이미지 최적화**: Next.js Image 컴포넌트 활용
- **페이지네이션**: 캐릭터/규칙 목록이 많아질 경우
- **캐싱 전략**: ISR (Incremental Static Regeneration) 고려
- **데이터베이스 인덱스**: 검색 쿼리 성능 모니터링

---

## 11. 트러블슈팅

### 11.1 자주 발생하는 문제

#### 문제 1: "relation does not exist" 에러
**원인**: 데이터베이스 스키마가 생성되지 않음  
**해결**: `docs/SUPABASE_SETUP.md` 참조하여 `db.sql` 실행

#### 문제 2: "new row violates row-level security policy" 에러
**원인**: RLS 정책이 설정되지 않음  
**해결**: `docs/SUPABASE_SETUP.md`의 RLS 설정 SQL 실행

#### 문제 3: 회원가입 후 profiles 테이블에 데이터가 없음
**원인**: 자동 프로필 생성 트리거가 설정되지 않음  
**해결**: `handle_new_user()` 함수 및 트리거 생성 SQL 실행

#### 문제 4: 환경 변수가 인식되지 않음
**원인**: 개발 서버가 환경 변수 변경을 감지하지 못함  
**해결**: `npm run dev` 재시작

#### 문제 5: 미들웨어에서 무한 리다이렉트
**원인**: 미들웨어 matcher 설정 오류  
**해결**: `src/middleware.ts`의 `config.matcher` 확인

---

## 12. 참고 자료

### 12.1 공식 문서
- [Next.js 공식 문서](https://nextjs.org/docs)
- [Supabase 공식 문서](https://supabase.com/docs)
- [TypeScript 공식 문서](https://www.typescriptlang.org/docs)

### 12.2 프로젝트 내부 문서
- `README.md`: 프로젝트 소개 및 빠른 시작 가이드
- `docs/v0.md`: 초기 제품 스펙 및 설계 원칙
- `docs/SUPABASE_SETUP.md`: Supabase 설정 상세 가이드
- `db.sql`: 데이터베이스 스키마 정의

### 12.3 주요 라이브러리
- [@supabase/ssr](https://github.com/supabase/ssr): Next.js App Router용 Supabase 클라이언트
- [lucide-react](https://lucide.dev/): 아이콘 라이브러리
- [use-debounce](https://github.com/xnimorz/use-debounce): 디바운싱 훅

---

## 13. 프로젝트 메타데이터

| 항목 | 값 |
|------|-----|
| **프로젝트명** | Novel Storg |
| **버전** | 0.1.0 (MVP) |
| **라이선스** | MIT |
| **Node.js 버전** | 20+ |
| **패키지 매니저** | npm |
| **배포 플랫폼** | Vercel (권장) |
| **데이터베이스** | Supabase (PostgreSQL) |

---

## 14. 개발 체크리스트

### 14.1 새로운 기능 추가 시
- [ ] 데이터베이스 스키마 변경 필요 여부 확인
- [ ] RLS 정책 추가/수정 필요 여부 확인
- [ ] TypeScript 타입 정의 업데이트 (`database.ts`)
- [ ] Server Action 또는 API Route 구현
- [ ] UI 컴포넌트 구현
- [ ] 에러 핸들링 추가
- [ ] 캐시 무효화 (`revalidatePath`) 확인
- [ ] 문서 업데이트

### 14.2 배포 전 체크리스트
- [ ] 환경 변수 설정 확인 (프로덕션)
- [ ] Supabase RLS 정책 활성화 확인
- [ ] 이메일 확인 기능 활성화 (프로덕션)
- [ ] 빌드 에러 없음 (`npm run build`)
- [ ] TypeScript 에러 없음 (`npm run lint`)
- [ ] 테스트 계정으로 주요 기능 테스트

---

## 15. 연락처 및 기여

### 15.1 이슈 리포팅
- GitHub Issues를 통해 버그 리포트 및 기능 제안

### 15.2 기여 가이드
- PR 환영
- 코드 스타일: ESLint 규칙 준수
- 커밋 메시지: 명확하고 간결하게

---

**문서 끝**

> 이 문서는 Novel Storg 프로젝트의 전체 구조를 이해하기 위한 가이드입니다.  
> 추가 질문이나 수정 사항은 프로젝트 관리자에게 문의하세요.
