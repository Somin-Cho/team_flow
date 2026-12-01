"""DB 표(테이블) 정의.

사람·수업·팀 + 로그인 세션 + 화면 데이터(공유 기록, 개인 설정, 동료평가 제출).
"""
from datetime import datetime, timezone

from sqlalchemy import (BigInteger, Boolean, DateTime, ForeignKey, Integer, LargeBinary, String, Text,
                        UniqueConstraint)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .db import Base


def now() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    login_id: Mapped[str] = mapped_column(String(40), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(40))
    role: Mapped[str] = mapped_column(String(20))  # "student" | "professor"
    student_no: Mapped[str | None] = mapped_column(String(20), nullable=True)
    pw_hash: Mapped[str] = mapped_column(String(200))
    must_change_pw: Mapped[bool] = mapped_column(Boolean, default=False)
    consent_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now)

    memberships: Mapped[list["TeamMember"]] = relationship(back_populates="user", cascade="all, delete-orphan")


class Course(Base):
    __tablename__ = "courses"
    id: Mapped[str] = mapped_column(String(20), primary_key=True)  # c1, c2 …
    name: Mapped[str] = mapped_column(String(80))
    term: Mapped[str] = mapped_column(String(10))  # "2026-2"
    professor_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    start: Mapped[int] = mapped_column(Integer, default=2)       # 조별과제 시작 주차
    end: Mapped[int] = mapped_column(Integer, default=15)        # 조별과제 끝 주차
    mid_from: Mapped[int] = mapped_column(Integer, default=8)
    mid_to: Mapped[int] = mapped_column(Integer, default=8)
    fin_from: Mapped[int] = mapped_column(Integer, default=15)
    fin_to: Mapped[int] = mapped_column(Integer, default=15)
    extra_on: Mapped[bool] = mapped_column(Boolean, default=False)
    extra_weeks: Mapped[str] = mapped_column(String(80), default="[]")  # JSON 목록
    ended: Mapped[bool] = mapped_column(Boolean, default=False)
    final_closed: Mapped[bool] = mapped_column(Boolean, default=False)  # 교수가 최종 평가를 일찍 마감

    teams: Mapped[list["Team"]] = relationship(back_populates="course", cascade="all, delete-orphan",
                                               order_by="Team.order")


class Team(Base):
    __tablename__ = "teams"
    id: Mapped[str] = mapped_column(String(20), primary_key=True)  # 화면의 프로젝트 id (p1, c1t2 …)
    course_id: Mapped[str] = mapped_column(ForeignKey("courses.id"))
    name: Mapped[str] = mapped_column(String(80))
    topic: Mapped[str] = mapped_column(String(200), default="")
    due: Mapped[str] = mapped_column(String(10), default="")
    order: Mapped[int] = mapped_column(Integer, default=0)

    course: Mapped[Course] = relationship(back_populates="teams")
    members: Mapped[list["TeamMember"]] = relationship(back_populates="team", cascade="all, delete-orphan",
                                                       order_by="TeamMember.order")


class TeamMember(Base):
    __tablename__ = "team_members"
    __table_args__ = (UniqueConstraint("team_id", "user_id"),)
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    team_id: Mapped[str] = mapped_column(ForeignKey("teams.id"))
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    order: Mapped[int] = mapped_column(Integer, default=0)

    team: Mapped[Team] = relationship(back_populates="members")
    user: Mapped[User] = relationship(back_populates="memberships")


class LoginSession(Base):
    """로그인 상태. 브라우저 쿠키에는 무작위 토큰을, DB에는 그 해시만 저장합니다."""
    __tablename__ = "sessions"
    token_hash: Mapped[str] = mapped_column(String(64), primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))


class Item(Base):
    """여럿이 함께 보는 기록 한 건.

    scope: 누가 볼 수 있는지 정하는 단위
      - team:<팀id>            작업·댓글·활동·채팅·성장 기록 (팀원 + 담당 교수, 채팅은 교수 제외)
      - course:<과목id>        일정 설정(학생도 봄), 교수 검토 의견(교수만)
      - note:<과목id>:<학생id>  쪽지 (그 학생과 담당 교수만)
    kind: task | comment | event | deadline | gprofile | gteam | chat | course | review | note
    """
    __tablename__ = "items"
    __table_args__ = (UniqueConstraint("scope", "kind", "key"),)
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    scope: Mapped[str] = mapped_column(String(80), index=True)
    kind: Mapped[str] = mapped_column(String(20))
    key: Mapped[str] = mapped_column(String(120))
    data: Mapped[str] = mapped_column(Text, default="{}")
    author_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)
    deleted: Mapped[bool] = mapped_column(Boolean, default=False)
    rev: Mapped[int] = mapped_column(BigInteger, index=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now)


class UserState(Base):
    """개인 화면 설정(메뉴 순서, 카드 접기, 임시 저장 등). 본인만 읽고 씁니다."""
    __tablename__ = "user_states"
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), primary_key=True)
    data: Mapped[str] = mapped_column(Text, default="{}")
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now)


class Evaluation(Base):
    """동료평가 제출 한 건. 평가자 본인만 원문을 보고, 교수에게는 공개 규칙에 따라 집계해 보냅니다."""
    __tablename__ = "evaluations"
    __table_args__ = (UniqueConstraint("team_id", "rater_id", "phase"),)
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    team_id: Mapped[str] = mapped_column(ForeignKey("teams.id"), index=True)
    rater_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    phase: Mapped[str] = mapped_column(String(20))  # 중간 | 최종 | 추가1 …
    data: Mapped[str] = mapped_column(Text, default="{}")
    submitted_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now)


class FileBlob(Base):
    """학생이 올린 결과물 파일의 내용. 파일 이름·설명 같은 정보는 items 표(kind=file)에 있고,
    누가 볼 수 있는지도 그 기록의 scope(팀)를 따라요."""
    __tablename__ = "file_blobs"
    id: Mapped[str] = mapped_column(String(40), primary_key=True)
    mime: Mapped[str] = mapped_column(String(120), default="application/octet-stream")
    size: Mapped[int] = mapped_column(Integer, default=0)
    data: Mapped[bytes] = mapped_column(LargeBinary)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now)


class Counter(Base):
    """변경 번호(rev) 등 숫자 하나짜리 값. rev 는 새로 바뀐 기록만 골라 보내는 데 쓰고,
    term_shift(학기 시작일 이동 일수)·demo_version(예시 데이터 판)도 여기에 둡니다."""
    __tablename__ = "counters"
    name: Mapped[str] = mapped_column(String(20), primary_key=True)
    value: Mapped[int] = mapped_column(BigInteger, default=0)
