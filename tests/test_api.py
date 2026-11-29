"""서버 규칙 시험.  실행:  python -m pytest -q   (teamflow-service 폴더에서)"""
import json
import os
import tempfile

_tmp = tempfile.mkdtemp()
os.environ["DATABASE_URL"] = f"sqlite:///{_tmp}/test.db"
os.environ["TODAY"] = "2026-10-12"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from server.main import app  # noqa: E402


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def session(client_unused, login_id):
    c = TestClient(app)
    r = c.post("/api/login", json={"login_id": login_id, "password": "1234"})
    assert r.status_code == 200, r.text
    return c


def push(c, *changes):
    return c.post("/api/sync", json={"changes": [dict(zip(("scope", "kind", "key", "data"), ch)) for ch in changes]}).json()


def test_login_and_wrong_password(client):
    assert client.post("/api/login", json={"login_id": "stu01", "password": "nope"}).status_code == 401
    assert client.get("/api/bootstrap").status_code == 401
    c = session(client, "stu01")
    b = c.get("/api/bootstrap").json()
    assert b["me"]["name"] == "김우진" and b["me"]["role"] == "student"
    assert {p["id"] for p in b["projects"]} == {"p1", "c2t3", "c0t1"}


def test_professor_never_gets_chat(client):
    p = session(client, "prof01")
    kinds = {i["kind"] for i in p.get("/api/bootstrap").json()["items"]}
    assert "chat" not in kinds and "task" in kinds
    s = session(client, "stu02")
    assert any(i["kind"] == "chat" for i in s.get("/api/bootstrap").json()["items"])


def test_cannot_confirm_own_task(client):
    s = session(client, "stu01")
    task = next(i["data"] for i in s.get("/api/bootstrap").json()["items"] if i["key"] == "t1")
    task = dict(task, status="확인 완료", confirmedBy="박세린")
    r = push(s, ("team:p1", "task", "t1", task))
    assert r["results"][0]["ok"] is False


def test_teammate_can_confirm(client):
    s1, s2 = session(client, "stu01"), session(client, "stu02")
    t = next(i["data"] for i in s1.get("/api/bootstrap").json()["items"] if i["key"] == "t1")
    assert push(s1, ("team:p1", "task", "t1", dict(t, status="확인 대기")))["results"][0]["ok"]
    t = dict(t, status="확인 완료", confirmedBy="조소민")  # 다른 사람 이름으로는 안 됨
    assert push(s2, ("team:p1", "task", "t1", t))["results"][0]["ok"] is False
    t["confirmedBy"] = "박세린"
    assert push(s2, ("team:p1", "task", "t1", t))["results"][0]["ok"]


def test_other_team_is_blocked(client):
    s = session(client, "stu01")
    r = push(s, ("team:c1t2", "task", "x1", {"id": "x1", "project": "c1t2", "owner": "강다은", "title": "x"}))
    assert r["results"][0]["ok"] is False
    assert not any(i["scope"] == "team:c1t2" for i in s.get("/api/bootstrap").json()["items"])


def test_professor_cannot_write_team_records(client):
    p = session(client, "prof01")
    r = push(p, ("team:p1", "comment", "c-x", {"name": "이교수", "text": "x", "task": "t1"}))
    assert r["results"][0]["ok"] is False


def test_peer_evaluation_stays_private(client):
    s1, s2, p = session(client, "stu01"), session(client, "stu02"), session(client, "prof01")
    resp = {n: {"d1": 4, "d2": 4, "d3": 4, "d4": 4, "d5": 4, "feedback": "비밀 근거"} for n in ("박세린", "조소민")}
    prof = {"name": "김우진", "level": 1, "evaluation": {"중간": {"responses": resp, "team": "good"}}, "drafts": {"x": 1}}
    assert push(s1, ("team:p1", "gprofile", "p1:김우진", prof))["results"][0]["ok"]
    seen = next(i["data"] for i in s2.get("/api/bootstrap").json()["items"] if i["key"] == "p1:김우진")
    assert "evaluation" not in seen and "drafts" not in seen and "비밀 근거" not in str(seen)
    # 다른 사람 성장 기록은 못 씀
    assert push(s2, ("team:p1", "gprofile", "p1:김우진", prof))["results"][0]["ok"] is False
    ev = p.get("/api/bootstrap").json()["evals"]["p1"]
    assert ev["mid"]["n"] == 3 and "비밀 근거" not in str(ev["mid"])  # 중간: 팀 단위 상태만
    assert ev["final"] is None  # 최종 마감 전에는 팀원별 결과 없음


def test_final_close_opens_results(client):
    p, s = session(client, "prof01"), session(client, "stu01")
    assert s.post("/api/courses/c1/final", json={"closed": True}).status_code == 403
    r = p.post("/api/courses/c1/final", json={"closed": True}).json()
    assert r["final"]["c1"] is True and r["evals"]["p1"]["final"] is not None
    p.post("/api/courses/c1/final", json={"closed": False})


def test_notes_are_private(client):
    s1, s2, p = session(client, "stu01"), session(client, "stu02"), session(client, "prof01")
    note = {"id": "n-test", "course": "c1", "student": "김우진", "from": "student", "at": "2026-10-12T10:00", "text": "질문", "read": False}
    assert push(s1, ("note:c1:김우진", "note", "n-test", note))["results"][0]["ok"]
    assert push(s2, ("note:c1:김우진", "note", "n-x", dict(note, id="n-x")))["results"][0]["ok"] is False
    assert not any(i["key"] == "n-test" for i in s2.get("/api/bootstrap").json()["items"])
    assert any(i["key"] == "n-test" for i in p.get("/api/bootstrap").json()["items"])
    # 교수는 학생 쪽지에 '읽음'만 표시할 수 있음
    assert push(p, ("note:c1:김우진", "note", "n-test", dict(note, read=True)))["results"][0]["ok"]
    assert push(p, ("note:c1:김우진", "note", "n-test", dict(note, text="바꿈")))["results"][0]["ok"] is False


def test_incremental_sync(client):
    s1, s2 = session(client, "stu01"), session(client, "stu02")
    rev = s2.get("/api/bootstrap").json()["rev"]
    push(s1, ("team:p1", "chat", "m-new", {"id": "m-new", "name": "김우진", "at": "2026-10-12T12:00", "text": "안녕"}))
    d = s2.get(f"/api/sync?since={rev}").json()
    assert [i["key"] for i in d["items"]] == ["m-new"]
    # 다른 사람 이름으로 채팅 불가
    r = push(s1, ("team:p1", "chat", "m-fake", {"id": "m-fake", "name": "박세린", "at": "x", "text": "가짜"}))
    assert r["results"][0]["ok"] is False


def test_static_and_config(client):
    assert client.get("/").status_code == 200
    assert "TF_SERVER" in client.get("/config.js").text


def test_ai_summary_is_anonymized_and_verified(client, monkeypatch):
    from server import ai
    seen = {}

    def fake(data):
        seen["data"] = data
        t = data["tasks"][0]["id"]
        return {"members": [
            {"member": "학생A", "lines": [{"text": "학생A는 작업을 제출했어요.", "evidence": [t]},
                                         {"text": "근거 없는 문장", "evidence": ["없는작업"]}]},
            {"member": "학생B", "lines": [{"text": "동료평가 서술이 있어요.", "evidence": ["peer_eval"]}]},
        ]}
    p = session(client, "prof01")
    monkeypatch.delenv("ANTHROPIC_API_KEY", raising=False)
    assert p.post("/api/ai/summary", json={"team": "c0t1"}).status_code == 503  # 키 없으면 기록 기반 문장 유지
    monkeypatch.setenv("ANTHROPIC_API_KEY", "test-key")
    monkeypatch.setattr(ai, "call_claude", fake)
    assert p.post("/api/ai/summary", json={"team": "c1t2"}).status_code == 403  # 최종 평가 전
    r = p.post("/api/ai/summary", json={"team": "c0t1"}).json()
    sent = json.dumps(seen["data"], ensure_ascii=False)
    for name in ("김우진", "정해솔", "권나래"):
        assert name not in sent  # 실명은 보내지 않음
    m = r["summary"]["members"]
    assert m["김우진"][0]["text"].startswith("김우진") and len(m["김우진"]) == 1  # 근거 없는 문장은 버림
    assert m["정해솔"][0]["evidence"] == ["동료평가"]
    s = session(client, "stu01")
    assert not any(i["kind"] == "ai" for i in s.get("/api/bootstrap").json()["items"])  # 학생에게는 안 감
    assert any(i["kind"] == "ai" for i in p.get("/api/bootstrap").json()["items"])
