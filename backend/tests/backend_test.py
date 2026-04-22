"""Case Pilot backend API tests."""
import os
import time
import pytest
import requests
from pymongo import MongoClient
from datetime import datetime, timezone, timedelta

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://case-pilot.preview.emergentagent.com").rstrip("/")
# Fallback read from frontend .env
if not BASE_URL or "preview" not in BASE_URL:
    with open("/app/frontend/.env") as f:
        for line in f:
            if line.startswith("REACT_APP_BACKEND_URL"):
                BASE_URL = line.split("=", 1)[1].strip().strip('"').rstrip("/")

MONGO_URL = os.environ.get("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = os.environ.get("DB_NAME", "test_database")


@pytest.fixture(scope="session")
def session_token():
    """Create test user + session directly in Mongo."""
    m = MongoClient(MONGO_URL)
    db = m[DB_NAME]
    uid = f"test-user-{int(time.time())}"
    token = f"test_session_{int(time.time())}"
    db.users.insert_one({
        "user_id": uid,
        "email": f"TEST_{uid}@example.com",
        "name": "Test User",
        "picture": "https://via.placeholder.com/150",
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    db.user_sessions.insert_one({
        "user_id": uid,
        "session_token": token,
        "expires_at": datetime.now(timezone.utc) + timedelta(days=7),
        "created_at": datetime.now(timezone.utc),
    })
    yield token
    db.users.delete_one({"user_id": uid})
    db.user_sessions.delete_many({"user_id": uid})
    db.cases.delete_many({"user_id": uid})


@pytest.fixture
def auth_headers(session_token):
    return {"Authorization": f"Bearer {session_token}", "Content-Type": "application/json"}


# ---- Health / Public ----
def test_root():
    r = requests.get(f"{BASE_URL}/api/")
    assert r.status_code == 200
    assert r.json()["app"] == "Case Pilot"


def test_villages_seeded():
    r = requests.get(f"{BASE_URL}/api/villages")
    assert r.status_code == 200
    data = r.json()
    assert len(data) >= 8
    names = [v["name"] for v in data]
    assert "Bishrakh" in names and "Chhaprauli" in names


def test_policies_seeded():
    r = requests.get(f"{BASE_URL}/api/policies")
    assert r.status_code == 200
    assert len(r.json()) >= 6


def test_policies_filter_board():
    r = requests.get(f"{BASE_URL}/api/policies", params={"doc_type": "Board Meeting"})
    assert r.status_code == 200
    data = r.json()
    assert len(data) >= 1
    assert all(p["doc_type"] == "Board Meeting" for p in data)


def test_court_cases_list_public():
    r = requests.get(f"{BASE_URL}/api/court-cases")
    assert r.status_code == 200
    assert isinstance(r.json(), list)


# ---- Auth ----
def test_auth_me_without_token():
    r = requests.get(f"{BASE_URL}/api/auth/me")
    assert r.status_code == 401


def test_auth_me_with_token(auth_headers):
    r = requests.get(f"{BASE_URL}/api/auth/me", headers=auth_headers)
    assert r.status_code == 200
    data = r.json()
    assert "email" in data and data["email"].startswith("TEST_")


# ---- Cases CRUD ----
def test_case_crud(auth_headers):
    # Create
    payload = {"title": "TEST_Case_Alpha", "court": "High Court", "petitioner": "X", "respondent": "Noida Authority"}
    r = requests.post(f"{BASE_URL}/api/cases", json=payload, headers=auth_headers)
    assert r.status_code == 200, r.text
    case = r.json()
    assert case["title"] == payload["title"]
    cid = case["case_id"]

    # List
    r = requests.get(f"{BASE_URL}/api/cases", headers=auth_headers)
    assert r.status_code == 200
    assert any(c["case_id"] == cid for c in r.json())

    # Patch
    r = requests.patch(f"{BASE_URL}/api/cases/{cid}", json={"status": "active"}, headers=auth_headers)
    assert r.status_code == 200
    assert r.json()["status"] == "active"

    # Get single verify
    r = requests.get(f"{BASE_URL}/api/cases/{cid}", headers=auth_headers)
    assert r.status_code == 200
    assert r.json()["status"] == "active"

    # Delete
    r = requests.delete(f"{BASE_URL}/api/cases/{cid}", headers=auth_headers)
    assert r.status_code == 200
    assert r.json()["deleted"] == 1

    # 404 after delete
    r = requests.get(f"{BASE_URL}/api/cases/{cid}", headers=auth_headers)
    assert r.status_code == 404


# ---- Court case lookup ----
def test_court_case_lookup(auth_headers):
    cnr = f"TEST-CNR-{int(time.time())}"
    r = requests.post(f"{BASE_URL}/api/court-cases/lookup", json={"cnr_number": cnr}, headers=auth_headers)
    assert r.status_code == 200
    assert r.json()["cnr_number"] == cnr
    # idempotent
    r2 = requests.post(f"{BASE_URL}/api/court-cases/lookup", json={"cnr_number": cnr}, headers=auth_headers)
    assert r2.status_code == 200


# ---- Stats ----
def test_stats(auth_headers):
    r = requests.get(f"{BASE_URL}/api/stats", headers=auth_headers)
    assert r.status_code == 200
    data = r.json()
    for k in ("my_cases", "villages", "policies", "court_cases"):
        assert k in data


# ---- AI Narrative (slow, runs against Claude) ----
def test_ai_generate_narrative(auth_headers):
    payload = {
        "case_context": "याची ने खसरा नंबर 123 पर अधिग्रहण के विरुद्ध याचिका दायर की है। भूमि वर्ष 1991 में अधिगृहीत की गई थी।",
        "court": "High Court Allahabad",
        "petitioner": "Ram Kumar",
        "respondent": "Noida Authority",
        "case_number": "WP-12345-2024",
        "relief_sought": "Quashing of acquisition notification",
        "language": "hindi",
        "mode": "pointwise",
    }
    r = requests.post(f"{BASE_URL}/api/ai/generate-narrative", json=payload, headers=auth_headers, timeout=90)
    assert r.status_code == 200, r.text
    data = r.json()
    assert "narrative" in data
    # Must contain Hindi (Devanagari)
    assert any("\u0900" <= ch <= "\u097F" for ch in data["narrative"]), "narrative missing Devanagari"


# ---- Logout ----
def test_logout():
    # Separate session so we don't kill the shared one
    m = MongoClient(MONGO_URL)
    db = m[DB_NAME]
    uid = f"test-logout-{int(time.time())}"
    token = f"logout_session_{int(time.time())}"
    db.users.insert_one({"user_id": uid, "email": f"TEST_{uid}@x.com", "name": "L", "created_at": datetime.now(timezone.utc).isoformat()})
    db.user_sessions.insert_one({"user_id": uid, "session_token": token, "expires_at": datetime.now(timezone.utc) + timedelta(days=1), "created_at": datetime.now(timezone.utc)})
    r = requests.post(f"{BASE_URL}/api/auth/logout", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200
    assert db.user_sessions.find_one({"session_token": token}) is None
    db.users.delete_one({"user_id": uid})
