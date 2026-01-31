# Development Guide

> 개발 환경 설정, 코드 규칙, 트러블슈팅 가이드

## 환경 설정

### 1. 의존성 설치
```bash
npm install
```

### 2. 환경 변수 설정
```bash
cp .env.local.example .env.local
# .env.local 파일에 Supabase URL과 ANON KEY 입력
```

### 3. Supabase 설정
[SUPABASE_SETUP.md](./SUPABASE_SETUP.md) 참조하여:
- 데이터베이스 스키마 생성
- 프로필 자동 생성 트리거 설정
- RLS 정책 활성화

### 4. 개발 서버 실행
```bash
npm run dev
```

## 코드 작성 규칙

### Server Actions

```typescript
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

**규칙**:
- 파일 상단에 `'use server'` 필수
- `supabase-server`에서 클라이언트 import
- 변경 후 `revalidatePath()` 호출
- 성공 시 `redirect()` 사용

### 클라이언트 컴포넌트

```typescript
'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase-client'

export default function MyComponent() {
  const [state, setState] = useState()
  // ...
}
```

**사용 시기**:
- 상태 관리 (`useState`, `useEffect`)
- 브라우저 API 사용
- 이벤트 핸들러

### 서버 컴포넌트 (기본)

```typescript
import { createClient } from '@/lib/supabase-server'

export default async function MyPage() {
  const supabase = await createClient()
  const { data } = await supabase.from('table').select()
  return <div>{/* ... */}</div>
}
```

**특징**:
- `'use client'` 없으면 기본적으로 서버 컴포넌트
- `async` 함수 가능
- `supabase-server` 사용

## 스타일링

### CSS Modules
```typescript
import styles from './component.module.css'

export default function Component() {
  return <div className={styles.container}>...</div>
}
```

### CSS 변수
```css
/* globals.css에 정의됨 */
:root {
  --background: #F9F9F7;    /* 베이지 배경 */
  --foreground: #171717;     /* 검은 텍스트 */
  --border-color: #D0D0D0;   /* 테두리 */
}

/* 사용 예 */
.card {
  background: var(--background);
  border: 1px solid var(--border-color);
}
```

## 타입 안정성

### 데이터베이스 타입 생성
```bash
npx supabase gen types typescript --project-id <project-id> > src/types/database.ts
```

### 사용 예
```typescript
import { Database } from '@/types/database'

type Work = Database['public']['Tables']['works']['Row']
```

## 프로젝트 구조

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
│   │       ├── rules/
│   │       ├── arcs/       # 스토리 아크
│   │       └── work-nav.tsx
│   ├── page.tsx
│   ├── layout.tsx
│   └── globals.css
├── components/             # 재사용 컴포넌트
│   ├── DynamicFields.tsx
│   ├── Search.tsx
│   └── LogoutButton.tsx
└── lib/                    # 유틸리티
    ├── supabase-client.ts
    ├── supabase-server.ts
    └── auth-helpers.ts     # 프로필 생성 헬퍼
```

## 트러블슈팅

### "relation does not exist" 에러
**원인**: 데이터베이스 스키마가 생성되지 않음  
**해결**: [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) 1단계 실행

### "new row violates row-level security policy"
**원인**: RLS 정책이 설정되지 않음  
**해결**: [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) 4단계 실행

### 회원가입 후 profiles 테이블에 데이터가 없음
**원인**: 자동 프로필 생성 트리거 미설정  
**해결**: [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) 2단계 실행

### 환경 변수가 인식되지 않음
**원인**: 개발 서버가 환경 변수 변경을 감지하지 못함  
**해결**: `npm run dev` 재시작

### 미들웨어에서 무한 리다이렉트
**원인**: 미들웨어 matcher 설정 오류  
**해결**: `src/middleware.ts`의 `config.matcher` 확인

### "WorkNav is not defined" 에러
**원인**: import 누락  
**해결**: `import WorkNav from './work-nav'` 추가

## 새 기능 추가 체크리스트

- [ ] 데이터베이스 스키마 변경 필요 여부 확인
- [ ] RLS 정책 추가/수정
- [ ] TypeScript 타입 업데이트
- [ ] Server Action 구현
- [ ] UI 컴포넌트 구현
- [ ] 에러 핸들링
- [ ] `revalidatePath()` 확인
- [ ] 문서 업데이트

## 배포 전 체크리스트

- [ ] 환경 변수 설정 (프로덕션)
- [ ] Supabase RLS 활성화 확인
- [ ] 이메일 확인 기능 활성화
- [ ] 빌드 에러 확인 (`npm run build`)
- [ ] TypeScript 에러 확인 (`npm run lint`)
- [ ] 주요 기능 테스트
