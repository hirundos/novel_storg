# Supabase 설정 가이드

이 문서는 Novel Storg 프로젝트를 위한 Supabase 설정 방법을 단계별로 안내합니다.

## 📋 목차

1. [데이터베이스 스키마 생성](#1-데이터베이스-스키마-생성)
2. [프로필 자동 생성 트리거 설정](#2-프로필-자동-생성-트리거-설정)
3. [Authentication 설정](#3-authentication-설정)
4. [Row Level Security (RLS) 설정](#4-row-level-security-rls-설정)
5. [환경 변수 확인](#5-환경-변수-확인)

---

## 1. 데이터베이스 스키마 생성

### 단계:
1. **Supabase Dashboard** 접속 (https://supabase.com/dashboard)
2. 프로젝트 선택
3. 왼쪽 메뉴에서 **SQL Editor** 클릭
4. **New Query** 버튼 클릭
5. 아래 SQL 전체를 복사하여 붙여넣기
6. **Run** 버튼 클릭 (또는 `Ctrl/Cmd + Enter`)

### SQL 코드:

```sql
-- UUID 생성
create extension if not exists "uuid-ossp";

-- 벡터 검색 (Supabase 기본 지원)
create extension if not exists vector;

-- Supabase Auth를 사용하므로 auth.users를 참조
-- 추가 사용자 정보가 필요한 경우 profiles 테이블 사용
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  display_name text,
  created_at timestamp with time zone default now()
);

create table works (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  genre text,
  description text,
  created_at timestamp with time zone default now()
);

create table characters (
  id uuid primary key default uuid_generate_v4(),
  work_id uuid not null references works(id) on delete cascade,
  name text not null,
  role text,
  traits jsonb default '{}'::jsonb,
  appearance jsonb default '{}'::jsonb,
  abilities jsonb default '{}'::jsonb,
  first_chapter int,
  notes text,
  version int default 1,
  updated_at timestamp with time zone default now()
);

create table world_rules (
  id uuid primary key default uuid_generate_v4(),
  work_id uuid not null references works(id) on delete cascade,
  category text,
  content text not null,
  constraints jsonb default '{}'::jsonb,
  version int default 1,
  updated_at timestamp with time zone default now()
);

create table relationships (
  id uuid primary key default uuid_generate_v4(),
  work_id uuid not null references works(id) on delete cascade,
  from_character uuid not null references characters(id) on delete cascade,
  to_character uuid not null references characters(id) on delete cascade,
  relation_type text,
  notes text
);

create table story_arcs (
  id uuid primary key default uuid_generate_v4(),
  work_id uuid not null references works(id) on delete cascade,
  title text not null,
  summary text,
  start_chapter int,
  end_chapter int
);

create table chapters (
  id uuid primary key default uuid_generate_v4(),
  work_id uuid not null references works(id) on delete cascade,
  arc_id uuid references story_arcs(id),
  chapter_number int not null,
  summary text,
  draft_content text,
  final_content text,
  status text default 'planned', -- planned / drafted / published
  created_at timestamp with time zone default now(),
  unique (work_id, chapter_number)
);

create table chapter_events (
  id uuid primary key default uuid_generate_v4(),
  chapter_id uuid not null references chapters(id) on delete cascade,
  event_order int not null,
  description text not null,
  involved_characters uuid[] default '{}'
);

create table rag_documents (
  id uuid primary key default uuid_generate_v4(),
  work_id uuid not null references works(id) on delete cascade,
  source_type text not null,   -- character / rule / arc / chapter
  source_id uuid not null,
  content text not null,
  embedding vector(1536),
  updated_at timestamp with time zone default now()
);

-- 작품별 빠른 조회
create index idx_characters_work_id on characters(work_id);
create index idx_world_rules_work_id on world_rules(work_id);
create index idx_chapters_work_id on chapters(work_id);

-- 회차 이벤트 정렬
create index idx_chapter_events_chapter_id
on chapter_events(chapter_id, event_order);

-- RAG 벡터 검색
create index idx_rag_embedding
on rag_documents
using ivfflat (embedding vector_cosine_ops)
with (lists = 100);
```

✅ **성공 확인**: SQL Editor 하단에 "Success. No rows returned" 메시지가 표시되면 성공입니다.

---

## 2. 프로필 자동 생성 트리거 설정

회원가입 시 자동으로 `profiles` 테이블에 레코드를 생성하는 트리거를 설정합니다.

### 단계:
1. **SQL Editor**에서 새 쿼리 생성
2. 아래 SQL 복사하여 붙여넣기
3. **Run** 버튼 클릭

### SQL 코드:

```sql
-- 회원가입 시 자동으로 profiles 테이블에 레코드 생성
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'display_name'
  );
  return new;
end;
$$ language plpgsql security definer;

-- 트리거 생성
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
```

✅ **성공 확인**: "Success. No rows returned" 메시지 확인

---

## 3. Authentication 설정

### 3.1 Email 인증 활성화 확인

1. 왼쪽 메뉴에서 **Authentication** 클릭
2. **Providers** 탭 선택
3. **Email** 프로바이더가 활성화되어 있는지 확인

### 3.2 이메일 확인 비활성화 (개발 환경)

개발 중에는 이메일 확인을 비활성화하면 편리합니다:

1. **Authentication** → **Providers** → **Email**
2. **Confirm email** 토글을 **OFF**로 설정
3. **Save** 버튼 클릭

⚠️ **주의**: 프로덕션 환경에서는 이메일 확인을 활성화하는 것을 권장합니다!

### 3.3 Site URL 설정 (선택사항)

1. **Authentication** → **URL Configuration**
2. **Site URL**: `http://localhost:3000` (개발 환경)
3. **Redirect URLs**에 추가:
   - `http://localhost:3000/**`

---

## 4. Row Level Security (RLS) 설정

사용자가 자신의 데이터만 접근할 수 있도록 보안 정책을 설정합니다.

### 단계:
1. **SQL Editor**에서 새 쿼리 생성
2. 아래 SQL 복사하여 붙여넣기
3. **Run** 버튼 클릭

### SQL 코드:

```sql
-- profiles 테이블 RLS 활성화
alter table profiles enable row level security;

-- 사용자는 자신의 프로필만 조회 가능
create policy "Users can view own profile"
  on profiles for select
  using (auth.uid() = id);

-- 사용자는 자신의 프로필만 업데이트 가능
create policy "Users can update own profile"
  on profiles for update
  using (auth.uid() = id);

-- 사용자는 자신의 프로필만 생성 가능 (자동 트리거 실패 시 대비)
create policy "Users can insert own profile"
  on profiles for insert
  with check (auth.uid() = id);

-- works 테이블 RLS 활성화
alter table works enable row level security;

-- 사용자는 자신의 작품만 조회 가능
create policy "Users can view own works"
  on works for select
  using (auth.uid() = user_id);

-- 사용자는 자신의 작품만 생성 가능
create policy "Users can create own works"
  on works for insert
  with check (auth.uid() = user_id);

-- 사용자는 자신의 작품만 업데이트 가능
create policy "Users can update own works"
  on works for update
  using (auth.uid() = user_id);

-- 사용자는 자신의 작품만 삭제 가능
create policy "Users can delete own works"
  on works for delete
  using (auth.uid() = user_id);

-- characters 테이블 RLS
alter table characters enable row level security;

create policy "Users can manage characters in own works"
  on characters for all
  using (
    exists (
      select 1 from works
      where works.id = characters.work_id
      and works.user_id = auth.uid()
    )
  );

-- world_rules 테이블 RLS
alter table world_rules enable row level security;

create policy "Users can manage rules in own works"
  on world_rules for all
  using (
    exists (
      select 1 from works
      where works.id = world_rules.work_id
      and works.user_id = auth.uid()
    )
  );

-- relationships 테이블 RLS
alter table relationships enable row level security;

create policy "Users can manage relationships in own works"
  on relationships for all
  using (
    exists (
      select 1 from works
      where works.id = relationships.work_id
      and works.user_id = auth.uid()
    )
  );

-- story_arcs 테이블 RLS
alter table story_arcs enable row level security;

create policy "Users can manage arcs in own works"
  on story_arcs for all
  using (
    exists (
      select 1 from works
      where works.id = story_arcs.work_id
      and works.user_id = auth.uid()
    )
  );

-- chapters 테이블 RLS
alter table chapters enable row level security;

create policy "Users can manage chapters in own works"
  on chapters for all
  using (
    exists (
      select 1 from works
      where works.id = chapters.work_id
      and works.user_id = auth.uid()
    )
  );

-- chapter_events 테이블 RLS
alter table chapter_events enable row level security;

create policy "Users can manage events in own chapters"
  on chapter_events for all
  using (
    exists (
      select 1 from chapters
      join works on works.id = chapters.work_id
      where chapters.id = chapter_events.chapter_id
      and works.user_id = auth.uid()
    )
  );

-- rag_documents 테이블 RLS
alter table rag_documents enable row level security;

create policy "Users can manage rag docs in own works"
  on rag_documents for all
  using (
    exists (
      select 1 from works
      where works.id = rag_documents.work_id
      and works.user_id = auth.uid()
    )
  );
```

✅ **성공 확인**: "Success. No rows returned" 메시지 확인

---

## 5. 환경 변수 확인

### 단계:
1. Supabase Dashboard에서 **Settings** (톱니바퀴 아이콘) 클릭
2. **API** 탭 선택
3. 다음 값들을 복사:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** 키 → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### .env.local 파일 업데이트:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

⚠️ **중요**: `.env.local` 파일을 수정한 후 개발 서버를 재시작하세요!

```bash
# 개발 서버 재시작
npm run dev
```

---

## ✅ 설정 완료 체크리스트

- [ ] 데이터베이스 스키마 생성 완료
- [ ] 프로필 자동 생성 트리거 설정 완료
- [ ] Email 인증 설정 확인
- [ ] Row Level Security (RLS) 정책 설정 완료
- [ ] 환경 변수 (.env.local) 설정 완료
- [ ] 개발 서버 재시작 완료

---

## 🧪 테스트 방법

1. 브라우저에서 `http://localhost:3000` 접속
2. 자동으로 `/login`으로 리다이렉트되는지 확인
3. "Sign Up" 클릭하여 회원가입 테스트
4. 로그인 후 작품 생성 테스트
5. Supabase Dashboard → **Table Editor**에서 데이터 확인

---

## 🆘 문제 해결

### "relation does not exist" 에러
→ 1단계 (데이터베이스 스키마 생성)를 다시 실행하세요.

### "new row violates row-level security policy" 에러
→ 4단계 (RLS 설정)를 다시 실행하세요.

### 회원가입 후 profiles 테이블에 데이터가 없음
→ 2단계 (트리거 설정)를 다시 실행하세요.

### 환경 변수가 인식되지 않음
→ 개발 서버를 재시작하세요 (`npm run dev`).

---

## 📚 추가 리소스

- [Supabase 공식 문서](https://supabase.com/docs)
- [Supabase Auth 가이드](https://supabase.com/docs/guides/auth)
- [Row Level Security 가이드](https://supabase.com/docs/guides/auth/row-level-security)
