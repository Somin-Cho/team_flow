"""Team Flow 서버 패키지.

같은 폴더 위의 .env 파일이 있으면 읽어서 환경변수로 씁니다 (이미 설정된 값은 그대로 둠).
"""
import os
from pathlib import Path

_env = Path(__file__).resolve().parent.parent / ".env"
if _env.exists():
    for line in _env.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            if v.strip():
                os.environ.setdefault(k.strip(), v.strip())
