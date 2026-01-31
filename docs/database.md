# Database Architecture

> 데이터베이스 스키마 및 RLS 정책 상세 문서

## ERD (Entity Relationship Diagram)

```
auth.users (Supabase Auth)
    ↓ (1:1)
profiles
    ↓ (1:N)
works
    ↓ (1:N)
    ├── characters
    │   ↓ (N:N via relationships)
    │   └── relationships
    ├── world_rules
    ├── story_arcs
    │   ↓ (1:N)
    │   └── chapters
    │       ↓ (1:N)
    │       └── chapter_events
    └── rag_documents
```

## 테이블 스키마

### profiles

```sql
CREATE TABLE profiles (
  id              uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email           text UNIQUE NOT NULL,
  display_name    text,
  created_at      timestamp with time zone DEFAULT now()
);
```

**목적**: Supabase Auth와 연동된 사용자 프로필  
**트리거**: 회원가입 시 `handle_new_user()` 함수로 자동 생성

### works

```sql
CREATE TABLE works (
  id              uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title           text NOT NULL,
  genre           text,
  description     text,
  created_at      timestamp with time zone DEFAULT now()
);
```

**목적**: 작가의 작품 정보  
**관계**: 1 user → N works

### characters

```sql
CREATE TABLE characters (
  id              uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  work_id         uuid NOT NULL REFERENCES works(id) ON DELETE CASCADE,
  name            text NOT NULL,
  role            text,
  traits          jsonb DEFAULT '{}'::jsonb,
  appearance      jsonb DEFAULT '{}'::jsonb,
  abilities       jsonb DEFAULT '{}'::jsonb,
  first_chapter   int,
  notes           text,
  version         int DEFAULT 1,
  updated_at      timestamp with time zone DEFAULT now()
);
```

**목적**: 작품별 캐릭터 정보  
**특징**: JSONB 필드로 유연한 데이터 구조 지원

### world_rules

```sql
CREATE TABLE world_rules (
  id              uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  work_id         uuid NOT NULL REFERENCES works(id) ON DELETE CASCADE,
  category        text,
  content         text NOT NULL,
  constraints     jsonb DEFAULT '{}'::jsonb,
  version         int DEFAULT 1,
  updated_at      timestamp with time zone DEFAULT now()
);
```

**목적**: 작품의 세계관 설정

### story_arcs

```sql
CREATE TABLE story_arcs (
  id              uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  work_id         uuid NOT NULL REFERENCES works(id) ON DELETE CASCADE,
  title           text NOT NULL,
  summary         text,
  start_chapter   int,
  end_chapter     int
);
```

**목적**: 스토리 아크/플롯 라인 관리

### relationships

```sql
CREATE TABLE relationships (
  id              uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  work_id         uuid NOT NULL REFERENCES works(id) ON DELETE CASCADE,
  from_character  uuid NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
  to_character    uuid NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
  relation_type   text,
  notes           text
);
```

**목적**: 캐릭터 간 방향성 있는 관계 정의

### chapters

```sql
CREATE TABLE chapters (
  id              uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  work_id         uuid NOT NULL REFERENCES works(id) ON DELETE CASCADE,
  arc_id          uuid REFERENCES story_arcs(id),
  chapter_number  int NOT NULL,
  summary         text,
  draft_content   text,
  final_content   text,
  status          text DEFAULT 'planned',
  created_at      timestamp with time zone DEFAULT now(),
  UNIQUE (work_id, chapter_number)
);
```

**목적**: 챕터 관리 (초안/최종본 분리)

### chapter_events

```sql
CREATE TABLE chapter_events (
  id                  uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  chapter_id          uuid NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
  event_order         int NOT NULL,
  description         text NOT NULL,
  involved_characters uuid[] DEFAULT '{}'
);
```

**목적**: 챕터 내 이벤트 타임라인 관리

### rag_documents

```sql
CREATE TABLE rag_documents (
  id              uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  work_id         uuid NOT NULL REFERENCES works(id) ON DELETE CASCADE,
  source_type     text NOT NULL,
  source_id       uuid NOT NULL,
  content         text NOT NULL,
  embedding       vector(1536),
  updated_at      timestamp with time zone DEFAULT now()
);
```

**목적**: 향후 RAG 기반 검색을 위한 벡터 저장

## 인덱스 전략

```sql
-- 작품별 빠른 조회
CREATE INDEX idx_characters_work_id ON characters(work_id);
CREATE INDEX idx_world_rules_work_id ON world_rules(work_id);
CREATE INDEX idx_chapters_work_id ON chapters(work_id);

-- 회차 이벤트 정렬
CREATE INDEX idx_chapter_events_chapter_id 
  ON chapter_events(chapter_id, event_order);

-- RAG 벡터 검색
CREATE INDEX idx_rag_embedding 
  ON rag_documents 
  USING ivfflat (embedding vector_cosine_ops) 
  WITH (lists = 100);
```

## Row Level Security (RLS)

### 기본 원칙
모든 테이블에 RLS 활성화. 사용자는 자신의 데이터만 접근 가능.

### works 테이블 정책

```sql
-- 조회
CREATE POLICY "Users can view own works"
  ON works FOR SELECT
  USING (auth.uid() = user_id);

-- 생성
CREATE POLICY "Users can create own works"
  ON works FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- 수정
CREATE POLICY "Users can update own works"
  ON works FOR UPDATE
  USING (auth.uid() = user_id);

-- 삭제
CREATE POLICY "Users can delete own works"
  ON works FOR DELETE
  USING (auth.uid() = user_id);
```

### 하위 테이블 정책 (characters, world_rules, story_arcs 등)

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

**원리**: `works` 테이블과 조인하여 소유권 확인  
**적용 대상**: characters, world_rules, relationships, story_arcs, chapters, chapter_events, rag_documents

### profiles 테이블 정책

```sql
-- 조회
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

-- 수정
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- 생성 (트리거 실패 시 대비)
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);
```
