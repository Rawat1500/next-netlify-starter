"""Case Pilot - Noida Authority Legal Portal Backend."""
from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Cookie, Header, Depends
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import uuid
import httpx
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime, timezone, timedelta

from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# DB
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

app = FastAPI(title="Case Pilot API")
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger("case-pilot")


# ============== MODELS ==============
class User(BaseModel):
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class Case(BaseModel):
    case_id: str = Field(default_factory=lambda: f"case_{uuid.uuid4().hex[:10]}")
    user_id: str
    title: str
    case_number: Optional[str] = ""
    cnr_number: Optional[str] = ""
    court: str  # High Court / Supreme Court / District / Civil
    petitioner: Optional[str] = ""
    respondent: Optional[str] = ""
    village: Optional[str] = ""
    khasra_no: Optional[str] = ""
    status: str = "pending"  # pending / active / closed
    next_hearing: Optional[str] = ""
    brief: Optional[str] = ""
    narrative: Optional[str] = ""
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class CaseCreate(BaseModel):
    title: str
    case_number: Optional[str] = ""
    cnr_number: Optional[str] = ""
    court: str
    petitioner: Optional[str] = ""
    respondent: Optional[str] = ""
    village: Optional[str] = ""
    khasra_no: Optional[str] = ""
    status: Optional[str] = "pending"
    next_hearing: Optional[str] = ""
    brief: Optional[str] = ""


class Village(BaseModel):
    village_id: str = Field(default_factory=lambda: f"vil_{uuid.uuid4().hex[:8]}")
    name: str
    tehsil: str = "Dadri"
    sector: Optional[str] = ""
    total_khasra: int = 0
    total_area_hectares: float = 0.0
    notification_year: Optional[int] = None
    notes: Optional[str] = ""


class Policy(BaseModel):
    policy_id: str = Field(default_factory=lambda: f"pol_{uuid.uuid4().hex[:8]}")
    title: str
    doc_type: str  # Board Meeting / Policy / Circular / Notification
    date: str
    summary: Optional[str] = ""
    source_url: Optional[str] = ""


class CourtCase(BaseModel):
    ext_id: str = Field(default_factory=lambda: f"ext_{uuid.uuid4().hex[:8]}")
    cnr_number: str
    case_title: str
    court: str
    status: str
    filing_date: Optional[str] = ""
    next_hearing: Optional[str] = ""
    parties: Optional[str] = ""
    last_synced: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class NarrativeRequest(BaseModel):
    case_context: str
    court: str = "High Court"
    petitioner: Optional[str] = ""
    respondent: Optional[str] = ""
    case_number: Optional[str] = ""
    relief_sought: Optional[str] = ""
    language: str = "hindi"  # hindi / english / bilingual
    mode: str = "pointwise"  # pointwise / narrative / counter-affidavit


class NarrativeResponse(BaseModel):
    narrative: str
    mode: str
    language: str


# ============== AUTH HELPERS ==============
async def get_current_user(
    request: Request,
    session_token: Optional[str] = Cookie(None),
    authorization: Optional[str] = Header(None),
) -> User:
    token = session_token
    if not token and authorization and authorization.startswith("Bearer "):
        token = authorization.replace("Bearer ", "").strip()
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")

    session = await db.user_sessions.find_one({"session_token": token}, {"_id": 0})
    if not session:
        raise HTTPException(status_code=401, detail="Invalid session")

    expires_at = session.get("expires_at")
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at and expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at and expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Session expired")

    user_doc = await db.users.find_one({"user_id": session["user_id"]}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=401, detail="User not found")
    if isinstance(user_doc.get("created_at"), str):
        user_doc["created_at"] = datetime.fromisoformat(user_doc["created_at"])
    return User(**user_doc)


# ============== AUTH ROUTES ==============
@api_router.post("/auth/session")
async def auth_session(request: Request, response: Response):
    body = await request.json()
    session_id = body.get("session_id")
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")

    async with httpx.AsyncClient(timeout=15.0) as hx:
        r = await hx.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id},
        )
    if r.status_code != 200:
        raise HTTPException(status_code=401, detail="Invalid session_id")
    data = r.json()

    email = data["email"]
    user_doc = await db.users.find_one({"email": email}, {"_id": 0})
    if user_doc:
        user_id = user_doc["user_id"]
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {"name": data["name"], "picture": data.get("picture")}},
        )
    else:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        await db.users.insert_one({
            "user_id": user_id,
            "email": email,
            "name": data["name"],
            "picture": data.get("picture"),
            "created_at": datetime.now(timezone.utc).isoformat(),
        })

    session_token = data["session_token"]
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    await db.user_sessions.insert_one({
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": expires_at,
        "created_at": datetime.now(timezone.utc),
    })

    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=7 * 24 * 3600,
        path="/",
    )
    return {"user_id": user_id, "email": email, "name": data["name"], "picture": data.get("picture")}


@api_router.get("/auth/me", response_model=User)
async def auth_me(current: User = Depends(get_current_user)):
    return current


@api_router.post("/auth/logout")
async def auth_logout(
    response: Response,
    session_token: Optional[str] = Cookie(None),
    authorization: Optional[str] = Header(None),
):
    token = session_token
    if not token and authorization and authorization.startswith("Bearer "):
        token = authorization.replace("Bearer ", "").strip()
    if token:
        await db.user_sessions.delete_one({"session_token": token})
    response.delete_cookie("session_token", path="/", samesite="none", secure=True)
    return {"ok": True}


# ============== CASE ROUTES ==============
@api_router.get("/cases", response_model=List[Case])
async def list_cases(current: User = Depends(get_current_user)):
    docs = await db.cases.find({"user_id": current.user_id}, {"_id": 0}).sort("created_at", -1).to_list(500)
    for d in docs:
        if isinstance(d.get("created_at"), str):
            d["created_at"] = datetime.fromisoformat(d["created_at"])
    return [Case(**d) for d in docs]


@api_router.post("/cases", response_model=Case)
async def create_case(payload: CaseCreate, current: User = Depends(get_current_user)):
    case = Case(user_id=current.user_id, **payload.model_dump())
    doc = case.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.cases.insert_one(doc)
    return case


@api_router.get("/cases/{case_id}", response_model=Case)
async def get_case(case_id: str, current: User = Depends(get_current_user)):
    doc = await db.cases.find_one({"case_id": case_id, "user_id": current.user_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Not found")
    if isinstance(doc.get("created_at"), str):
        doc["created_at"] = datetime.fromisoformat(doc["created_at"])
    return Case(**doc)


@api_router.patch("/cases/{case_id}", response_model=Case)
async def update_case(case_id: str, payload: dict, current: User = Depends(get_current_user)):
    payload.pop("case_id", None); payload.pop("user_id", None); payload.pop("created_at", None)
    await db.cases.update_one({"case_id": case_id, "user_id": current.user_id}, {"$set": payload})
    doc = await db.cases.find_one({"case_id": case_id, "user_id": current.user_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Not found")
    if isinstance(doc.get("created_at"), str):
        doc["created_at"] = datetime.fromisoformat(doc["created_at"])
    return Case(**doc)


@api_router.delete("/cases/{case_id}")
async def delete_case(case_id: str, current: User = Depends(get_current_user)):
    res = await db.cases.delete_one({"case_id": case_id, "user_id": current.user_id})
    return {"deleted": res.deleted_count}


# ============== AI NARRATIVE ==============
@api_router.post("/ai/generate-narrative", response_model=NarrativeResponse)
async def generate_narrative(req: NarrativeRequest, current: User = Depends(get_current_user)):
    if not EMERGENT_LLM_KEY:
        raise HTTPException(status_code=500, detail="LLM key missing")

    lang_directive = {
        "hindi": "Respond ENTIRELY in formal legal Hindi (Devanagari). Use terms like प्रत्यावेदन, बिंदुवार आख्या, याची, प्रत्यर्थी.",
        "english": "Respond ENTIRELY in formal legal English.",
        "bilingual": "Respond in Hindi first, followed by an English translation for each point.",
    }.get(req.language, "Respond in Hindi.")

    mode_directive = {
        "pointwise": "Produce a numbered, BINDU-WAR (point-wise) AAKHYA in the format used by Noida Authority officers responding to High Court writ petitions. Each point must address a specific allegation or paragraph from the petition. Keep tone respectful, factual, and cite relevant sections of the UP Industrial Area Development Act 1976, Noida Act, and LA Act where relevant.",
        "narrative": "Produce a comprehensive legal narrative (continuous prose) describing the factual background, legal position of Noida Authority, and prayer for dismissal.",
        "counter-affidavit": "Produce a formal counter-affidavit format with preliminary objections, parawise reply, and grounds.",
    }.get(req.mode, "Produce a point-wise response.")

    system_msg = (
        "You are an expert legal drafting assistant for Noida Authority (New Okhla Industrial Development Authority). "
        "You draft responses to High Court / Supreme Court petitions, counter-affidavits, and reports (आख्या). "
        "You are deeply familiar with UP Industrial Area Development Act 1976, Land Acquisition Act, Noida Master Plan, "
        "Noida village records, and allied policies. Output must be legally sound, formal, and ready for submission. "
        f"{lang_directive} {mode_directive}"
    )

    user_content = f"""COURT: {req.court}
CASE NUMBER: {req.case_number or 'N/A'}
PETITIONER (याची): {req.petitioner or 'N/A'}
RESPONDENT (प्रत्यर्थी): {req.respondent or 'Noida Authority'}
RELIEF SOUGHT: {req.relief_sought or 'Not specified'}

CASE FACTS / CONTEXT FROM PATWARI:
{req.case_context}

TASK: Draft the response as instructed. Use proper legal terminology.
For Hindi output, use numbered points like:
  1. यह कि ...
  2. यह कि ...
End with 'प्रार्थना' / 'प्रार्थी' section.
"""

    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"narrative_{current.user_id}_{uuid.uuid4().hex[:6]}",
            system_message=system_msg,
        ).with_model("anthropic", "claude-sonnet-4-5-20250929")
        result = await chat.send_message(UserMessage(text=user_content))
        return NarrativeResponse(narrative=str(result), mode=req.mode, language=req.language)
    except Exception as e:
        logger.exception("narrative gen failed")
        raise HTTPException(status_code=500, detail=f"AI error: {str(e)}")


# ============== VILLAGES ==============
@api_router.get("/villages", response_model=List[Village])
async def list_villages(q: Optional[str] = None):
    query = {}
    if q:
        query["name"] = {"$regex": q, "$options": "i"}
    docs = await db.villages.find(query, {"_id": 0}).sort("name", 1).to_list(500)
    return [Village(**d) for d in docs]


@api_router.post("/villages", response_model=Village)
async def create_village(v: Village, current: User = Depends(get_current_user)):
    await db.villages.insert_one(v.model_dump())
    return v


# ============== POLICIES ==============
@api_router.get("/policies", response_model=List[Policy])
async def list_policies(doc_type: Optional[str] = None, q: Optional[str] = None):
    query = {}
    if doc_type:
        query["doc_type"] = doc_type
    if q:
        query["title"] = {"$regex": q, "$options": "i"}
    docs = await db.policies.find(query, {"_id": 0}).sort("date", -1).to_list(500)
    return [Policy(**d) for d in docs]


@api_router.post("/policies", response_model=Policy)
async def create_policy(p: Policy, current: User = Depends(get_current_user)):
    await db.policies.insert_one(p.model_dump())
    return p


# ============== COURT CASES SEARCH ==============
@api_router.get("/court-cases", response_model=List[CourtCase])
async def list_court_cases(q: Optional[str] = None):
    query = {}
    if q:
        query["$or"] = [
            {"cnr_number": {"$regex": q, "$options": "i"}},
            {"case_title": {"$regex": q, "$options": "i"}},
        ]
    docs = await db.court_cases.find(query, {"_id": 0}).sort("last_synced", -1).to_list(500)
    for d in docs:
        if isinstance(d.get("last_synced"), str):
            d["last_synced"] = datetime.fromisoformat(d["last_synced"])
    return [CourtCase(**d) for d in docs]


@api_router.post("/court-cases/lookup", response_model=CourtCase)
async def lookup_court_case(payload: dict, current: User = Depends(get_current_user)):
    """Lookup a CNR number. Currently stores a placeholder record; integration with
    eCourts scraping can be added here. Records what CNR was queried and makes it retrievable."""
    cnr = payload.get("cnr_number", "").strip()
    if not cnr:
        raise HTTPException(status_code=400, detail="cnr_number required")
    existing = await db.court_cases.find_one({"cnr_number": cnr}, {"_id": 0})
    if existing:
        if isinstance(existing.get("last_synced"), str):
            existing["last_synced"] = datetime.fromisoformat(existing["last_synced"])
        return CourtCase(**existing)
    cc = CourtCase(
        cnr_number=cnr,
        case_title=payload.get("case_title", "Pending verification from eCourts"),
        court=payload.get("court", "High Court Allahabad"),
        status=payload.get("status", "Lookup Pending"),
        filing_date=payload.get("filing_date", ""),
        next_hearing=payload.get("next_hearing", ""),
        parties=payload.get("parties", ""),
    )
    doc = cc.model_dump()
    doc["last_synced"] = doc["last_synced"].isoformat()
    await db.court_cases.insert_one(doc)
    return cc


# ============== HEALTH / ROOT ==============
@api_router.get("/")
async def root():
    return {"app": "Case Pilot", "status": "ok"}


@api_router.get("/stats")
async def stats(current: User = Depends(get_current_user)):
    return {
        "my_cases": await db.cases.count_documents({"user_id": current.user_id}),
        "villages": await db.villages.count_documents({}),
        "policies": await db.policies.count_documents({}),
        "court_cases": await db.court_cases.count_documents({}),
    }


# ============== SEED ==============
@app.on_event("startup")
async def seed():
    if await db.villages.count_documents({}) == 0:
        await db.villages.insert_many([
            {"village_id": f"vil_{uuid.uuid4().hex[:8]}", "name": "Bishrakh", "tehsil": "Dadri", "sector": "71, 72", "total_khasra": 812, "total_area_hectares": 432.5, "notification_year": 1991, "notes": "Acquired under UP Industrial Area Development Act, 1976"},
            {"village_id": f"vil_{uuid.uuid4().hex[:8]}", "name": "Chhaprauli", "tehsil": "Dadri", "sector": "62, 63", "total_khasra": 620, "total_area_hectares": 289.2, "notification_year": 1989, "notes": "Partial acquisition complete."},
            {"village_id": f"vil_{uuid.uuid4().hex[:8]}", "name": "Sadarpur", "tehsil": "Dadri", "sector": "45", "total_khasra": 514, "total_area_hectares": 198.7, "notification_year": 1992, "notes": ""},
            {"village_id": f"vil_{uuid.uuid4().hex[:8]}", "name": "Barola", "tehsil": "Dadri", "sector": "49", "total_khasra": 408, "total_area_hectares": 145.0, "notification_year": 1990, "notes": ""},
            {"village_id": f"vil_{uuid.uuid4().hex[:8]}", "name": "Morna", "tehsil": "Dadri", "sector": "35", "total_khasra": 720, "total_area_hectares": 356.1, "notification_year": 1988, "notes": ""},
            {"village_id": f"vil_{uuid.uuid4().hex[:8]}", "name": "Hoshiyarpur", "tehsil": "Dadri", "sector": "51", "total_khasra": 310, "total_area_hectares": 112.4, "notification_year": 1995, "notes": ""},
            {"village_id": f"vil_{uuid.uuid4().hex[:8]}", "name": "Sorkha", "tehsil": "Dadri", "sector": "73", "total_khasra": 560, "total_area_hectares": 245.8, "notification_year": 1993, "notes": ""},
            {"village_id": f"vil_{uuid.uuid4().hex[:8]}", "name": "Bhangel", "tehsil": "Dadri", "sector": "102", "total_khasra": 901, "total_area_hectares": 478.9, "notification_year": 1987, "notes": "Largest acquired village in Noida."},
        ])

    if await db.policies.count_documents({}) == 0:
        await db.policies.insert_many([
            {"policy_id": f"pol_{uuid.uuid4().hex[:8]}", "title": "UP Industrial Area Development Act, 1976", "doc_type": "Policy", "date": "1976-04-12", "summary": "Founding legislation establishing Noida and other UP industrial authorities.", "source_url": "https://www.noidaauthorityonline.in/"},
            {"policy_id": f"pol_{uuid.uuid4().hex[:8]}", "title": "207th Board Meeting Minutes", "doc_type": "Board Meeting", "date": "2024-06-17", "summary": "Decisions on farmer additional compensation, group housing FAR revisions, and land allotment policy updates.", "source_url": "https://www.noidaauthorityonline.in/"},
            {"policy_id": f"pol_{uuid.uuid4().hex[:8]}", "title": "Noida Abadi Regularisation Policy, 2011", "doc_type": "Policy", "date": "2011-07-15", "summary": "Policy for regularisation of pre-acquisition abadi in acquired villages. Referenced in multiple writ petitions.", "source_url": ""},
            {"policy_id": f"pol_{uuid.uuid4().hex[:8]}", "title": "Additional Compensation 64.7% Circular", "doc_type": "Circular", "date": "2014-03-21", "summary": "Circular on disbursement of 64.7% additional compensation to farmers per Patwari Parishad settlement.", "source_url": ""},
            {"policy_id": f"pol_{uuid.uuid4().hex[:8]}", "title": "Building Regulations 2010 (amended 2023)", "doc_type": "Policy", "date": "2023-11-02", "summary": "Building bye-laws governing FAR, setbacks and permissible uses across Noida sectors.", "source_url": ""},
            {"policy_id": f"pol_{uuid.uuid4().hex[:8]}", "title": "Farmer 10% Developed Plot Scheme", "doc_type": "Notification", "date": "2019-05-10", "summary": "Scheme for allotment of developed abadi plots (10%) to land losers.", "source_url": ""},
        ])


app.include_router(api_router)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db():
    client.close()
