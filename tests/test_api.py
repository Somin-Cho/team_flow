"""서버 규칙 시험.  실행:  python -m pytest -q   (teamflow-service 폴더에서)"""
import json
import os
import tempfile

_tmp = tempfile.mkdtemp()
os.environ["DATABASE_URL"] = f"sqlite:///{_tmp}/test.db"
os.environ["TODAY"] = "2026-12-02"  # 실제 학사력 14주차 (발표 전날)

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
    assert {p["id"] for p in b["projects"]} == {"p1", "c2t3", "c0t1", "c3t1"}


def test_professor_never_gets_chat(client):
    p = session(client, "prof01")
    kinds = {i["kind"] for i in p.get("/api/bootstrap").json()["items"]}
    assert "chat" not in kinds and "task" in kinds
    s = session(client, "stu02")
    assert any(i["kind"] == "chat" for i in s.get("/api/bootstrap").json()["items"])


def test_cannot_confirm_own_task(client):
    s = session(client, "stu01")
    task = next(i["data"] for i in s.get("/api/bootstrap").json()["items"] if i["key"] == "c3t1-t4")
    assert task["owner"] == "김우진"
    task = dict(task, status="확인 완료", confirmedBy="김우진")
    r = push(s, ("team:c3t1", "task", "c3t1-t4", task))
    assert r["results"][0]["ok"] is False


def test_teammate_can_confirm(client):
    s1, s2 = session(client, "stu01"), session(client, "stu02")
    t = next(i["data"] for i in s1.get("/api/bootstrap").json()["items"] if i["key"] == "c3t1-t1")
    assert t["owner"] == "김우진" and t["status"] == "확인 대기"  # 초기 수업: 킥오프 회의록이 확인을 기다려요
    t = dict(t, status="확인 완료", confirmedBy="조소민")  # 다른 사람 이름으로는 안 됨
    assert push(s2, ("team:c3t1", "task", "c3t1-t1", t))["results"][0]["ok"] is False
    t["confirmedBy"] = "박세린"
    assert push(s2, ("team:c3t1", "task", "c3t1-t1", t))["results"][0]["ok"]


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
    s1, s2, p = session(client, "stu01"), session(client, "stu20"), session(client, "prof01")
    resp = {n: {"d1": 4, "d2": 4, "d3": 4, "d4": 4, "d5": 4, "feedback": "비밀 근거"} for n in ("최하람", "송유나")}
    prof = {"name": "김우진", "level": 1, "evaluation": {"최종": {"responses": resp, "team": "good"}}, "drafts": {"x": 1}}
    assert push(s1, ("team:c2t3", "gprofile", "c2t3:김우진", prof))["results"][0]["ok"]
    seen = next(i["data"] for i in s2.get("/api/bootstrap").json()["items"] if i["key"] == "c2t3:김우진")
    assert "evaluation" not in seen and "drafts" not in seen and "비밀 근거" not in str(seen)
    # 다른 사람 성장 기록은 못 씀
    assert push(s2, ("team:c2t3", "gprofile", "c2t3:김우진", prof))["results"][0]["ok"] is False
    ev = p.get("/api/bootstrap").json()["evals"]["c2t3"]
    assert ev["mid"]["n"] == 3 and "비밀 근거" not in str(ev["mid"])  # 중간: 팀 단위 상태만
    assert ev["final"] is None  # 진행 중 수업: 최종 마감 전에는 팀원별 결과 없음


def test_final_close_opens_results(client):
    p, s = session(client, "prof01"), session(client, "stu01")
    assert s.post("/api/courses/c2/final", json={"closed": True}).status_code == 403
    assert p.get("/api/bootstrap").json()["final"]["c2"] is False
    r = p.post("/api/courses/c2/final", json={"closed": True}).json()
    assert r["final"]["c2"] is True and r["evals"]["c2t3"]["final"] is not None
    p.post("/api/courses/c2/final", json={"closed": False})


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

    def fake(data, *a, **k):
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
    monkeypatch.setattr(ai, "client", lambda: None)
    monkeypatch.setattr(ai, "pick_model", lambda cl, refresh=False: "test-model")
    assert p.post("/api/ai/summary", json={"team": "c2t1"}).status_code == 403  # 진행 중 수업: 최종 평가 전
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


def test_korean_particles_follow_real_name():
    from server.ai import restore_names
    real = {"학생A": "김우진", "학생B": "박세린", "학생C": "서예린", "학생D": "이하늘"}
    assert restore_names("학생B가 의견을 남겼어요.", real) == "박세린이 의견을 남겼어요."
    assert restore_names("학생A는 작업을 맡았어요.", real) == "김우진은 작업을 맡았어요."
    assert restore_names("학생D를 도왔어요.", real) == "이하늘을 도왔어요."
    assert restore_names("담당은 학생A예요.", real) == "담당은 김우진이에요."
    assert restore_names("학생B로부터 받은 자료", real) == "박세린으로부터 받은 자료"
    assert restore_names("학생D로 바뀌었어요.", real) == "이하늘로 바뀌었어요."
    assert restore_names("학생C의 작업", real) == "서예린의 작업"



def test_three_course_stages(client):
    p = session(client, "prof01")
    b = p.get("/api/bootstrap").json()
    assert b["final"] == {"c1": True, "c2": False, "c3": False, "c0": True}  # 완료 · 진행 중 · 초기 · 지난 학기
    items = b["items"]
    lv = {i["key"]: i["data"]["level"] for i in items if i["kind"] == "gprofile"}
    assert {lv[k] for k in lv if k.startswith("c3")} == {1}            # 초기: 모두 알
    assert max(lv[k] for k in lv if k.startswith("c2")) >= 2           # 진행 중: 아기·어린 용
    done = [i["data"] for i in items if i["kind"] == "gprofile" and i["key"].split(":")[0] in ("p1", "c1t2", "c1t3", "c1t4")]
    assert any(d["rewards"] for d in done) and any(not d["rewards"] for d in done)  # 동료평가 결과에 따라 아이템이 달라요
    assert any(i["data"]["level"] == 4 for i in items if i["kind"] == "gprofile")


def test_files_upload_view_and_permissions(client):
    s1, s2, other, p = session(client, "stu01"), session(client, "stu02"), session(client, "stu04"), session(client, "prof01")
    seeded = [i for i in p.get("/api/bootstrap").json()["items"] if i["kind"] == "file" and i["scope"] == "team:p1"]
    assert seeded and all(i["data"]["task"] for i in seeded)  # 예시 결과물이 작업에 붙어 있어요
    fid = seeded[0]["key"]
    assert p.get(f"/api/files/{fid}").status_code == 200                # 담당 교수는 근거로 열어 봄
    assert other.get(f"/api/files/{fid}").status_code == 404            # 다른 팀 학생은 못 봄
    r = s1.post("/api/files", data={"team": "c3t1", "task": "c3t1-t2", "description": "초안"},
                files=[("files", ("주제후보.md", "# 후보".encode(), "text/markdown"))])
    assert r.status_code == 200, r.text
    new = r.json()["items"][0]
    assert new["data"]["name"] == "주제후보.md" and new["data"]["author"] == "김우진"
    got = s2.get(f"/api/files/{new['key']}")
    assert got.status_code == 200 and got.content.decode() == "# 후보"
    assert "sandbox" in got.headers["content-security-policy"]
    assert p.post("/api/files", data={"team": "c3t1", "task": "c3t1-t2"},
                  files=[("files", ("x.txt", b"x", "text/plain"))]).status_code == 403  # 교수는 못 올림
    assert other.post("/api/files", data={"team": "c3t1", "task": "c3t1-t2"},
                      files=[("files", ("x.txt", b"x", "text/plain"))]).status_code == 403
    # 파일 정보는 sync 로 직접 못 씀 (서버 주소로만)
    assert push(s1, ("team:c3t1", "file", "fake", {"id": "fake", "task": "c3t1-t2", "name": "x"}))["results"][0]["ok"] is False
    assert s2.delete(f"/api/files/{new['key']}").status_code == 403    # 올린 사람만 지움
    assert s1.delete(f"/api/files/{new['key']}").status_code == 200
    assert s2.get(f"/api/files/{new['key']}").status_code == 404
