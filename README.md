# Novel Storg - 소설 창작 관리 시스템

Next.js와 Supabase를 활용한 소설 창작 관리 애플리케이션입니다.

## 🚀 시작하기

### 1. 환경 변수 설정

`.env.local` 파일을 생성하고 다음 내용을 추가하세요:

```env
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 2. Supabase 설정

#### 2.1 데이터베이스 스키마 생성

Supabase 대시보드의 SQL Editor에서 `db.sql` 파일의 내용을 실행하세요.

#### 2.2 Supabase Auth 활성화

1. Supabase 대시보드 → **Authentication** → **Providers**로 이동
2. **Email** 프로바이더가 활성화되어 있는지 확인
3. (선택사항) **Confirm email** 설정을 비활성화하면 개발 시 편리합니다

#### 2.3 프로필 자동 생성 트리거 (선택사항)

회원가입 시 자동으로 프로필을 생성하려면 다음 SQL을 실행하세요:

```sql
-- 회원가입 시 자동으로 profiles 테이블에 레코드 생성
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, display_name)
  values (new.id, new.email, new.raw_user_meta_data->>'display_name');
  return new;
end;
$$ language plpgsql security definer;

-- 트리거 생성
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
```

### 3. 의존성 설치

```bash
npm install
```

### 4. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어 확인하세요.

## 📋 주요 기능

- ✅ **Supabase Auth 인증**: 이메일/비밀번호 기반 회원가입 및 로그인
- ✅ **작품 관리**: 소설 작품 생성 및 관리
- ✅ **캐릭터 관리**: 작품별 캐릭터 정보 관리
- ✅ **세계관 규칙**: 작품의 세계관 설정 관리
- ✅ **챕터 관리**: 챕터별 내용 작성 및 관리
- ✅ **속성 템플릿 시스템**: 반복 입력되는 캐릭터 속성을 템플릿으로 저장/재사용

### 🆕 속성 템플릿 시스템

캐릭터의 특성, 외형, 능력 등을 템플릿으로 저장하여 재사용할 수 있습니다.

**추가 마이그레이션 필요**: Supabase SQL Editor에서 `docs/sql/add_attribute_templates.sql` 실행

```bash
# 템플릿 테이블 생성
# Supabase Dashboard → SQL Editor에서 실행
cat docs/sql/add_attribute_templates.sql
```

## 🛠️ 기술 스택

- **프레임워크**: Next.js 16 (App Router)
- **언어**: TypeScript
- **데이터베이스**: Supabase (PostgreSQL)
- **인증**: Supabase Auth
- **스타일링**: CSS Modules
- **아이콘**: Lucide React

## 📁 프로젝트 구조

```
src/
├── app/                    # Next.js App Router 페이지
│   ├── login/             # 로그인 페이지
│   ├── signup/            # 회원가입 페이지
│   ├── works/             # 작품 관리 페이지
│   └── page.tsx           # 메인 페이지 (작품 목록)
├── components/            # 재사용 가능한 컴포넌트
├── lib/                   # 유틸리티 및 설정
│   ├── supabase-client.ts # 클라이언트용 Supabase
│   └── supabase-server.ts # 서버용 Supabase
├── types/                 # TypeScript 타입 정의
└── middleware.ts          # 인증 미들웨어
```

## 🔐 인증 시스템

이 프로젝트는 **Supabase Auth**를 사용합니다:

- 회원가입: `/signup`
- 로그인: `/login`
- 자동 세션 관리 (쿠키 기반)
- 보호된 라우트 (미들웨어를 통한 자동 리다이렉트)

## 📝 추가 명령어

- **프로덕션 빌드**: `npm run build`
- **프로덕션 서버 실행**: `npm start`
- **린트 검사**: `npm run lint`

## 🤝 기여

이슈나 PR은 언제든지 환영합니다!

## 📄 라이선스

MIT License
