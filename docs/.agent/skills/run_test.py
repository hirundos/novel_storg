import subprocess
import sys

def run_jest(file_path):
    print(f"🚀 Running tests for: {file_path}")
    result = subprocess.run(["npm", "test", file_path], capture_output=True, text=True)
    return result.stdout + result.stderr

if __name__ == "__main__":
    if len(sys.argv) > 1:
        print(run_jest(sys.argv[1]))