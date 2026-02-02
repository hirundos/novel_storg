# 테스트 문서

## 개요
Novel Storg 프로젝트의 테스트 설정 및 실행 가이드입니다.

## 테스트 환경

### 사용 도구
- **Jest**: 테스트 프레임워크
- **React Testing Library**: React 컴포넌트 테스트
- **@testing-library/user-event**: 사용자 인터랙션 시뮬레이션
- **@testing-library/jest-dom**: 커스텀 매처

### 설정 파일
- `jest.config.js`: Jest 설정
- `jest.setup.ts`: 테스트 환경 초기화

## 테스트 실행

```bash
# 모든 테스트 실행
npm test

# Watch 모드로 실행
npm run test:watch

# 특정 파일만 테스트
npm test -- DynamicFields.test.tsx

# 커버리지 포함
npm test -- --coverage
```

## 테스트 파일 구조

```
src/
├── components/
│   ├── DynamicFields.tsx
│   ├── DynamicFields.test.tsx     # 13개 테스트
│   ├── Search.tsx
│   └── Search.test.tsx            # 5개 테스트
└── actions/
    ├── template-actions.ts
    └── template-actions.test.ts   # 6개 테스트
```

## 테스트 커버리지

### DynamicFields 컴포넌트 (13 tests)
- ✅ 기본 렌더링 및 라벨 표시
- ✅ 초기 데이터 필드 렌더링
- ✅ 필드 추가 기능
- ✅ 필드 제거 기능
- ✅ 필드 값 변경 시 onChange 호출
- ✅ workId와 category가 있을 때 템플릿 버튼 표시
- ✅ workId 없을 때 템플릿 버튼 숨김
- ✅ 템플릿 패널 열 때 템플릿 목록 로드
- ✅ 템플릿 저장 기능
- ✅ 템플릿 불러오기 기능
- ✅ 템플릿 삭제 기능 (모킹 검증)
- ✅ 빈 초기 데이터 처리
- ✅ 빈 키 필터링

### Search 컴포넌트 (5 tests)
- ✅ placeholder와 함께 렌더링
- ✅ URL 파라미터에서 초기값 표시
- ✅ 사용자 입력 시 URL 업데이트
- ✅ 입력 클리어 시 쿼리 파라미터 제거
- ✅ 검색 시 기존 URL 파라미터 유지

### Template Actions (6 tests)
- ✅ getTemplates: workId와 category로 템플릿 조회
- ✅ getTemplates: 에러 시 빈 배열 반환
- ✅ saveTemplate: 새 템플릿 저장 성공
- ✅ saveTemplate: 저장 실패 시 에러 throw
- ✅ deleteTemplate: 템플릿 삭제 성공
- ✅ deleteTemplate: 삭제 실패 시 에러 throw

## 테스트 결과

```
Test Suites: 3 passed, 3 total
Tests:       24 passed, 24 total
Snapshots:   0 total
Time:        ~8s
```

## 모킹 전략

### Next.js 라우터 모킹
```typescript
jest.mock('next/navigation', () => ({
  useSearchParams: jest.fn(),
  useRouter: jest.fn(),
  usePathname: jest.fn(),
}))
```

### Supabase 클라이언트 모킹
```typescript
jest.mock('@/lib/supabase-server', () => ({
  createClient: jest.fn(),
}))
```

### Debounce 모킹
```typescript
jest.mock('use-debounce', () => ({
  useDebouncedCallback: (callback: Function) => callback,
}))
```

## 테스트 작성 가이드

### 1. 파일 네이밍
- 테스트 파일은 `*.test.tsx` 또는 `*.test.ts` 형식
- 테스트 대상 파일과 같은 디렉토리에 위치

### 2. 테스트 구조
```typescript
describe('Component/Function Name', () => {
  beforeEach(() => {
    // 각 테스트 전 초기화
  })

  describe('Feature Group', () => {
    it('should do something when condition', async () => {
      // Arrange
      // Act
      // Assert
    })
  })
})
```

### 3. 비동기 테스트
```typescript
it('should update state', async () => {
  const user = userEvent.setup()
  render(<Component />)
  
  await user.click(button)
  
  await waitFor(() => {
    expect(mockFunction).toHaveBeenCalled()
  })
})
```

## 향후 개선 사항

### 추가 예정 테스트
- [ ] CharacterForm 컴포넌트 테스트
- [ ] RuleForm 컴포넌트 테스트
- [ ] ArcForm 컴포넌트 테스트
- [ ] 인증 관련 Server Actions 테스트
- [ ] E2E 테스트 (Playwright)

### 커버리지 목표
- 컴포넌트: 80% 이상
- Server Actions: 90% 이상
- 전체: 75% 이상

## 트러블슈팅

### Jest 설정 오류
- **문제**: TypeScript 파싱 오류
- **해결**: `jest.config.js`를 CommonJS 형식으로 변경, Next.js의 `next/jest` 사용

### 모킹 관련 이슈
- **문제**: Next.js 훅 모킹 실패
- **해결**: `jest.mock()`을 파일 최상단에 배치

### 비동기 테스트 타임아웃
- **문제**: `waitFor` 타임아웃
- **해결**: debounce를 즉시 실행하도록 모킹

## 참고 자료
- [Jest 공식 문서](https://jestjs.io/)
- [React Testing Library](https://testing-library.com/react)
- [Next.js Testing Guide](https://nextjs.org/docs/testing)
