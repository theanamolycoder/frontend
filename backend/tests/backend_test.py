"""Backend API tests for CodeMaster Integrity Platform (iteration 2)."""
import os
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://integrity-workspace.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"
HERO = "INV-2411-0142"


@pytest.fixture(scope="module")
def s():
    return requests.Session()


# ---------- Health ----------
class TestHealth:
    def test_health(self, s):
        r = s.get(f"{API}/health")
        assert r.status_code == 200
        data = r.json()
        assert data["seed"] is True
        assert len(data["detectors"]) == 5
        ids = {d["id"] for d in data["detectors"]}
        assert {"USI", "PCRE", "SCE", "BIE"}.issubset(ids)


# ---------- Reference data ----------
class TestReference:
    def test_detectors(self, s):
        r = s.get(f"{API}/detectors")
        assert r.status_code == 200
        assert len(r.json()) == 5

    def test_students(self, s):
        r = s.get(f"{API}/students")
        assert r.status_code == 200
        assert len(r.json()) == 7

    def test_assignments(self, s):
        r = s.get(f"{API}/assignments")
        assert r.status_code == 200
        assert len(r.json()) == 3

    def test_questions(self, s):
        r = s.get(f"{API}/questions")
        assert r.status_code == 200
        assert len(r.json()) == 3

    def test_teachers(self, s):
        r = s.get(f"{API}/teachers")
        assert r.status_code == 200
        assert len(r.json()) == 3

    def test_saved_views(self, s):
        r = s.get(f"{API}/saved-views")
        assert r.status_code == 200
        assert len(r.json()) == 6


# ---------- Investigations list ----------
class TestInvestigations:
    def test_list_all(self, s):
        r = s.get(f"{API}/investigations")
        assert r.status_code == 200
        docs = r.json()
        assert len(docs) == 7

    def test_filter_status_in_review(self, s):
        r = s.get(f"{API}/investigations", params={"status": "in_review"})
        assert r.status_code == 200
        docs = r.json()
        assert len(docs) > 0
        assert all(d["status"] == "in_review" for d in docs)

    def test_filter_risk_high(self, s):
        r = s.get(f"{API}/investigations", params={"risk": "high"})
        assert r.status_code == 200
        docs = r.json()
        assert len(docs) > 0
        assert all(d["risk"] == "high" for d in docs)

    def test_search_marcus(self, s):
        r = s.get(f"{API}/investigations", params={"q": "Marcus"})
        assert r.status_code == 200
        # Search is over id/submissionId/tags — Marcus may match a tag
        # Fall back to case-insensitive match — check for at least one result
        docs = r.json()
        assert isinstance(docs, list)
        # If empty, the tag search might not include name. Accept >=0 but log
        # Requirement says "at least one match"
        assert len(docs) >= 1, f"Expected at least 1 match for Marcus, got 0"

    def test_get_hero(self, s):
        r = s.get(f"{API}/investigations/{HERO}")
        assert r.status_code == 200
        d = r.json()
        assert d["id"] == HERO
        assert "studentId" in d
        assert d["evidenceCount"] == 14
        detectors = d.get("contributingDetectors", [])
        det_ids = {x.get("id") if isinstance(x, dict) else x for x in detectors}
        assert {"USI", "PCRE", "SCE", "BIE"}.issubset(det_ids)

    def test_evidence(self, s):
        r = s.get(f"{API}/investigations/{HERO}/evidence")
        assert r.status_code == 200
        items = r.json()
        assert len(items) == 14
        for it in items:
            assert "subsystem" in it
            assert "severity" in it
            assert "confidence" in it
            assert "polarity" in it

    def test_timeline(self, s):
        r = s.get(f"{API}/investigations/{HERO}/timeline")
        assert r.status_code == 200
        items = r.json()
        assert len(items) >= 1
        # Chronological check — timestamps should be non-decreasing
        ts = [it.get("timestamp") or it.get("t") or it.get("time") for it in items]
        ts_sortable = [t for t in ts if t]
        if len(ts_sortable) > 1:
            assert ts_sortable == sorted(ts_sortable)

    def test_correlations(self, s):
        r = s.get(f"{API}/investigations/{HERO}/correlations")
        assert r.status_code == 200
        docs = r.json()
        assert len(docs) == 3

    def test_conflicts(self, s):
        r = s.get(f"{API}/investigations/{HERO}/conflicts")
        assert r.status_code == 200
        docs = r.json()
        assert len(docs) == 1

    def test_graph(self, s):
        r = s.get(f"{API}/investigations/{HERO}/graph")
        assert r.status_code == 200
        d = r.json()
        assert "nodes" in d and "edges" in d
        assert len(d["nodes"]) > 0

    def test_code(self, s):
        r = s.get(f"{API}/investigations/{HERO}/code")
        assert r.status_code == 200
        d = r.json()
        assert "lines" in d
        assert isinstance(d["lines"], list)
        # filename should mention wordladder
        fname = d.get("filename") or d.get("name") or ""
        assert "wordladder" in fname.lower()

    def test_replay(self, s):
        r = s.get(f"{API}/investigations/{HERO}/replay")
        assert r.status_code == 200
        d = r.json()
        assert d.get("totalSeconds") == 2232
        assert "events" in d
        assert isinstance(d["events"], list)


# ---------- Decisions ----------
class TestDecision:
    def test_decision_escalate(self, s):
        r = s.post(f"{API}/investigations/INV-2411-0117/decision",
                   json={"verdict": "escalate", "reason": "This is a valid reason with enough text", "notes": ""})
        assert r.status_code == 200
        d = r.json()
        assert d["status"] == "escalated"
        assert d.get("decision", {}).get("verdict") == "escalate"

    def test_decision_reason_too_short(self, s):
        r = s.post(f"{API}/investigations/INV-2411-0117/decision",
                   json={"verdict": "escalate", "reason": "too short", "notes": ""})
        assert r.status_code == 400


# ---------- Bulk actions ----------
class TestBulk:
    def test_bulk_pin(self, s):
        r = s.post(f"{API}/investigations/bulk",
                   json={"ids": ["INV-2411-0128"], "action": "pin"})
        assert r.status_code == 200
        assert r.json()["updated"] == 1
        # verify persistence
        r2 = s.get(f"{API}/investigations/INV-2411-0128")
        assert r2.json().get("pinned") is True

    def test_bulk_escalate(self, s):
        r = s.post(f"{API}/investigations/bulk",
                   json={"ids": ["INV-2411-0128"], "action": "escalate"})
        assert r.status_code == 200
        assert r.json()["updated"] == 1
        r2 = s.get(f"{API}/investigations/INV-2411-0128")
        assert r2.json()["status"] == "escalated"

    def test_bulk_dismiss(self, s):
        r = s.post(f"{API}/investigations/bulk",
                   json={"ids": ["INV-2411-0128"], "action": "dismiss"})
        assert r.status_code == 200
        assert r.json()["updated"] == 1
        r2 = s.get(f"{API}/investigations/INV-2411-0128")
        assert r2.json()["status"] == "decided"

    def test_bulk_invalid_action(self, s):
        r = s.post(f"{API}/investigations/bulk",
                   json={"ids": ["INV-2411-0128"], "action": "delete_all"})
        assert r.status_code == 400


# ---------- Attachments ----------
class TestAttachments:
    def test_attachment_lifecycle(self, s):
        # create
        r = s.post(f"{API}/investigations/{HERO}/attachments",
                   json={"name": "TEST_panel-notes.pdf", "size": 12345, "contentType": "application/pdf"})
        assert r.status_code == 200
        doc = r.json()
        assert "id" in doc
        assert doc["name"] == "TEST_panel-notes.pdf"
        att_id = doc["id"]

        # list
        r2 = s.get(f"{API}/investigations/{HERO}/attachments")
        assert r2.status_code == 200
        ids = [a["id"] for a in r2.json()]
        assert att_id in ids

        # delete
        r3 = s.delete(f"{API}/investigations/{HERO}/attachments/{att_id}")
        assert r3.status_code == 200
        assert r3.json()["deleted"] is True

        # verify gone
        r4 = s.get(f"{API}/investigations/{HERO}/attachments")
        ids2 = [a["id"] for a in r4.json()]
        assert att_id not in ids2
