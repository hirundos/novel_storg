---
name: test-coder
description: Next.js 프로젝트의 컴포넌트, Hook, API Route에 대한 단위 및 통합 테스트 코드를 생성합니다.
---

# Next.js Test Coder Skill

## Frameworks
- **Unit/Integration:** Jest + React Testing Library
- **E2E (선택):** Playwright
- **Mocking:** MSW (Mock Service Worker)

## Instruction Rules
1. **Component Analysis:** 테스트할 파일이 `page.tsx`인지, `components/` 내의 공통 컴포넌트인지 확인합니다.
2. **Environment Check:** - 'use client'가 있으면 이벤트 핸들러와 상태 변경 위주로 테스트합니다.
   - Server Component라면 비즈니스 로직 유닛 테스트나 데이터 패칭 모킹에 집중합니다.
3. **File Naming:** 대상 파일이 `MyComponent.tsx`라면 `MyComponent.test.tsx`로 생성합니다.
4. **Mocking:** 외부 API 호출이 있다면 반드시 `msw`나 `jest.mock`을 사용하여 격리합니다.

## Code Style
- `describe` 블록으로 기능을 그룹화합니다.
- `it` 또는 `test` 문구는 "should [expected behavior] when [condition]" 형식을 권장합니다.

"테스트 코드를 작성한 후에는 반드시 ./docs/.agent/skills/run_test.py를 실행하여 테스트가 통과하는지 확인하고, 실패할 경우 코드를 수정하라."