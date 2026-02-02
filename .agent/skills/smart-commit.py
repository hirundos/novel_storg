import subprocess

def get_staged_files():
    # 현재 변경된 파일 목록 확인
    res = subprocess.run(["git", "status", "-s"], capture_output=True, text=True)
    return res.stdout.strip().split('\n')

def atomic_commit(files, message):
    # 특정 파일들만 add하고 커밋
    for f in files:
        subprocess.run(["git", "add", f.split()[-1]])
    subprocess.run(["git", "commit", "-m", message])
    print(f"✅ Committed: {message}")

# 에이전트가 이 스크립트를 사용하여 논리적으로 파일을 묶어 커밋하게 유도합니다.