"""비밀번호 해시 · 로그인 세션 · 로그인 시도 제한."""
import hashlib
import hmac
import secrets
import time
from collections import defaultdict, deque
from datetime import datetime, timedelta, timezone

from fastapi import Depends, HTTPException, Request
from sqlalchemy.orm import Session

from .db import get_db
from .models import LoginSession, User

COOKIE = "tf_session"
SESSION_DAYS = 14
ITERATIONS = 200_000


# ---------- 비밀번호 ----------
def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt), ITERATIONS).hex()
    return f"pbkdf2_sha256${ITERATIONS}${salt}${digest}"


def verify_password(password: str, stored: str) -> bool:
    try:
        _, iters, salt, digest = stored.split("$")
        test = hashlib.pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt), int(iters)).hex()
        return hmac.compare_digest(test, digest)
    except (ValueError, TypeError):
        return False


# ---------- 세션 ----------
def _hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def _utc(dt: datetime) -> datetime:
    return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)  # SQLite는 시간대를 빼고 돌려줍니다


def create_session(db: Session, user: User) -> str:
    token = secrets.token_urlsafe(32)
    db.add(LoginSession(token_hash=_hash_token(token), user_id=user.id,
                        expires_at=datetime.now(timezone.utc) + timedelta(days=SESSION_DAYS)))
    db.commit()
    return token


def delete_session(db: Session, token: str | None) -> None:
    if token:
        db.query(LoginSession).filter_by(token_hash=_hash_token(token)).delete()
        db.commit()


def user_from_token(db: Session, token: str | None) -> User | None:
    if not token:
        return None
    s = db.get(LoginSession, _hash_token(token))
    if not s:
        return None
    if _utc(s.expires_at) < datetime.now(timezone.utc):
        db.delete(s)
        db.commit()
        return None
    return db.get(User, s.user_id)


def current_user(request: Request, db: Session = Depends(get_db)) -> User:
    user = user_from_token(db, request.cookies.get(COOKIE))
    if not user:
        raise HTTPException(401, "로그인이 필요합니다.")
    return user


def require_professor(user: User = Depends(current_user)) -> User:
    if user.role != "professor":
        raise HTTPException(403, "교수 계정만 볼 수 있어요.")
    return user


# ---------- 로그인 시도 제한 (5분에 5번 실패하면 잠시 막기) ----------
MAX_FAILS, WINDOW = 5, 300
_fails: dict[str, deque] = defaultdict(deque)


def client_ip(request: Request) -> str:
    fwd = request.headers.get("x-forwarded-for")
    return fwd.split(",")[0].strip() if fwd else (request.client.host if request.client else "?")


def _key(request: Request, login_id: str) -> str:
    return f"{client_ip(request)}|{login_id.lower()}"


def too_many_fails(request: Request, login_id: str) -> bool:
    q = _fails[_key(request, login_id)]
    while q and q[0] < time.time() - WINDOW:
        q.popleft()
    return len(q) >= MAX_FAILS


def record_fail(request: Request, login_id: str) -> None:
    _fails[_key(request, login_id)].append(time.time())


def clear_fails(request: Request, login_id: str) -> None:
    _fails.pop(_key(request, login_id), None)
