"""데이터베이스 연결.

- 내 컴퓨터: 아무 설정이 없으면 teamflow.db (SQLite 파일) 를 씁니다.
- Render 등 배포: 환경변수 DATABASE_URL (PostgreSQL 주소) 을 넣으면 그쪽을 씁니다.
"""
import os
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

ROOT = Path(__file__).resolve().parent.parent


def database_url() -> str:
    url = os.environ.get("DATABASE_URL", "").strip()
    if not url:
        return f"sqlite:///{ROOT / 'teamflow.db'}"
    # Render·Heroku 형식(postgres://, postgresql://) → psycopg3 드라이버 형식으로 바꿉니다.
    for prefix in ("postgres://", "postgresql://"):
        if url.startswith(prefix):
            return "postgresql+psycopg://" + url[len(prefix):]
    return url


URL = database_url()
engine = create_engine(
    URL,
    pool_pre_ping=True,
    connect_args={"check_same_thread": False} if URL.startswith("sqlite") else {},
)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
