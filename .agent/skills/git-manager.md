---
name: git-manager
description: 변경 사항을 분석하여 기능 단위별로 'Atomic Commit'을 수행합니다. 커밋이 너무 커지지 않도록 관리합니다.
---

# Git Manager Skill

## Commit Strategy
1. **Change Analysis:** `git diff`를 통해 변경된 코드의 의도를 파악합니다.
2. **Logic Splitting:** 서로 다른 기능(예: UI 수정과 API 연동)이 섞여 있다면, 이를 하나의 커밋으로 묶지 말고 별도의 커밋으로 분리합니다.
3. **Conventional Commits:** 메시지는 반드시 아래 형식을 따릅니다:
   - `feat:` 새로운 기능
   - `fix:` 버그 수정
   - `refactor:` 코드 리팩토링
   - `test:` 테스트 코드 추가/수정

## Automated Workflow
- 대규모 작업 시, 한 번에 모든 파일을 `git add .` 하지 않습니다.
- 관련된 파일끼리 `git add [file1] [file2]`를 한 뒤 커밋하고, 다음 작업으로 넘어갑니다.
- 커밋 직전, `test-coder` 스킬이 있다면 테스트 통과 여부를 확인한 뒤 커밋할 것을 권장합니다.

## Constraints
- 커밋 메시지는 영어로 작성하되, 사용자가 요청하면 한글로 작성합니다.
- 작업이 완료되지 않은(컴파일 에러가 있는) 상태에서는 커밋하지 않습니다.