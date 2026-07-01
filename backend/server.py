from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone

from seed_core import (
    DETECTORS, STUDENTS, ASSIGNMENTS, QUESTIONS, SAVED_VIEWS, TEACHERS, INVESTIGATIONS,
)
from seed_evidence import EVIDENCE, TIMELINE, CORRELATIONS, CONFLICTS, GRAPHS, DETECTOR_RUNTIME
from seed_code import CODE, REPLAY

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

app = FastAPI(title="CodeMaster Integrity Platform")
api = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger("cip")


# ---------- Helpers ----------
def _strip_id(doc: dict) -> dict:
    if doc and "_id" in doc:
        doc.pop("_id", None)
    return doc


# ---------- Seed (idempotent) ----------
async def _seed_collection(name: str, docs: list, key: str = "id"):
    coll = db[name]
    for d in docs:
        await coll.update_one({key: d[key]}, {"$set": d}, upsert=True)


async def seed_all():
    await _seed_collection("students", STUDENTS)
    await _seed_collection("assignments", ASSIGNMENTS)
    await _seed_collection("questions", QUESTIONS)
    await _seed_collection("saved_views", SAVED_VIEWS)
    await _seed_collection("teachers", TEACHERS)
    await _seed_collection("investigations", INVESTIGATIONS)

    # detectors is a dict — flatten to list
    detector_docs = [v for v in DETECTORS.values()]
    await _seed_collection("detectors", detector_docs)

    # per-case collections
    for inv_id, items in EVIDENCE.items():
        await db.evidence.delete_many({"invId": inv_id})
        payload = [{**e, "invId": inv_id} for e in items]
        if payload:
            await db.evidence.insert_many(payload)

    for inv_id, items in TIMELINE.items():
        await db.timeline.delete_many({"invId": inv_id})
        payload = [{**e, "invId": inv_id, "seq": i} for i, e in enumerate(items)]
        if payload:
            await db.timeline.insert_many(payload)

    for inv_id, items in CORRELATIONS.items():
        await db.correlations.delete_many({"invId": inv_id})
        payload = [{**e, "invId": inv_id} for e in items]
        if payload:
            await db.correlations.insert_many(payload)

    for inv_id, items in CONFLICTS.items():
        await db.conflicts.delete_many({"invId": inv_id})
        payload = [{**e, "invId": inv_id} for e in items]
        if payload:
            await db.conflicts.insert_many(payload)

    for inv_id, g in GRAPHS.items():
        await db.graphs.update_one({"invId": inv_id}, {"$set": {"invId": inv_id, **g}}, upsert=True)

    for inv_id, rt in DETECTOR_RUNTIME.items():
        await db.detector_runtime.update_one({"invId": inv_id}, {"$set": {"invId": inv_id, "runtime": rt}}, upsert=True)

    for inv_id, code in CODE.items():
        await db.code.update_one({"invId": inv_id}, {"$set": {"invId": inv_id, **code}}, upsert=True)

    for inv_id, replay in REPLAY.items():
        await db.replay.update_one({"invId": inv_id}, {"$set": {"invId": inv_id, **replay}}, upsert=True)


@app.on_event("startup")
async def _startup():
    try:
        await seed_all()
        logger.info("Seed complete")
    except Exception as e:
        logger.exception("Seed failed: %s", e)


# ---------- Models ----------
class DecisionIn(BaseModel):
    model_config = ConfigDict(extra="ignore")
    verdict: str
    reason: str
    notes: Optional[str] = ""
    teacherId: Optional[str] = "t_1"


class BulkAction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    ids: List[str]
    action: str  # 'escalate' | 'dismiss' | 'pin' | 'unpin'
    reason: Optional[str] = ""


class SubmissionAttachment(BaseModel):
    model_config = ConfigDict(extra="ignore")
    name: str
    size: int
    contentType: Optional[str] = "application/octet-stream"


# ---------- Root ----------
@api.get("/")
async def root():
    return {"service": "CodeMaster Integrity Platform", "status": "ok"}


@api.get("/health")
async def health():
    return {
        "detectors": [
            {"id": d["id"], "healthy": d["healthy"], "version": d["version"], "latencyMs": d["latencyMs"], "warnings": d["warnings"]}
            for d in DETECTORS.values()
        ],
        "seed": True,
    }


# ---------- Reference data ----------
@api.get("/detectors")
async def list_detectors():
    docs = await db.detectors.find({}, {"_id": 0}).to_list(50)
    return docs


@api.get("/students")
async def list_students():
    return await db.students.find({}, {"_id": 0}).to_list(500)


@api.get("/students/{sid}")
async def get_student(sid: str):
    doc = await db.students.find_one({"id": sid}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Student not found")
    return doc


@api.get("/assignments")
async def list_assignments():
    return await db.assignments.find({}, {"_id": 0}).to_list(500)


@api.get("/questions")
async def list_questions():
    return await db.questions.find({}, {"_id": 0}).to_list(500)


@api.get("/saved-views")
async def list_saved_views():
    return await db.saved_views.find({}, {"_id": 0}).to_list(50)


@api.get("/teachers")
async def list_teachers():
    return await db.teachers.find({}, {"_id": 0}).to_list(50)


# ---------- Investigations ----------
@api.get("/investigations")
async def list_investigations(
    status: Optional[str] = None,
    risk: Optional[str] = None,
    q: Optional[str] = None,
):
    query = {}
    if status and status != "all":
        query["status"] = status
    if risk and risk != "all":
        query["risk"] = risk

    docs = await db.investigations.find(query, {"_id": 0}).to_list(1000)

    if q:
        q_low = q.lower()
        # build studentId -> name map for name-based search
        student_ids = {d.get("studentId") for d in docs if d.get("studentId")}
        student_docs = await db.students.find(
            {"id": {"$in": list(student_ids)}}, {"_id": 0, "id": 1, "name": 1, "number": 1}
        ).to_list(500)
        student_by_id = {s["id"]: s for s in student_docs}

        def matches(d):
            hay_parts = [d.get("id", ""), d.get("submissionId", ""), " ".join(d.get("tags", []) or [])]
            s = student_by_id.get(d.get("studentId"))
            if s:
                hay_parts.append(s.get("name", ""))
                hay_parts.append(s.get("number", ""))
            return q_low in " ".join(hay_parts).lower()

        docs = [d for d in docs if matches(d)]
    return docs


@api.get("/investigations/{inv_id}")
async def get_investigation(inv_id: str):
    doc = await db.investigations.find_one({"id": inv_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Investigation not found")
    return doc


@api.get("/investigations/{inv_id}/evidence")
async def get_evidence(inv_id: str):
    docs = await db.evidence.find({"invId": inv_id}, {"_id": 0}).to_list(500)
    for d in docs:
        d.pop("invId", None)
    return docs


@api.get("/investigations/{inv_id}/timeline")
async def get_timeline(inv_id: str):
    docs = await db.timeline.find({"invId": inv_id}, {"_id": 0}).sort("seq", 1).to_list(1000)
    for d in docs:
        d.pop("invId", None)
        d.pop("seq", None)
    return docs


@api.get("/investigations/{inv_id}/correlations")
async def get_correlations(inv_id: str):
    docs = await db.correlations.find({"invId": inv_id}, {"_id": 0}).to_list(100)
    for d in docs:
        d.pop("invId", None)
    return docs


@api.get("/investigations/{inv_id}/conflicts")
async def get_conflicts(inv_id: str):
    docs = await db.conflicts.find({"invId": inv_id}, {"_id": 0}).to_list(100)
    for d in docs:
        d.pop("invId", None)
    return docs


@api.get("/investigations/{inv_id}/graph")
async def get_graph(inv_id: str):
    doc = await db.graphs.find_one({"invId": inv_id}, {"_id": 0})
    if not doc:
        return {"nodes": [], "edges": []}
    doc.pop("invId", None)
    return doc


@api.get("/investigations/{inv_id}/detector-runtime")
async def get_detector_runtime(inv_id: str):
    doc = await db.detector_runtime.find_one({"invId": inv_id}, {"_id": 0})
    if not doc:
        return {}
    return doc.get("runtime", {})


@api.get("/investigations/{inv_id}/code")
async def get_code(inv_id: str):
    doc = await db.code.find_one({"invId": inv_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Code not found")
    doc.pop("invId", None)
    return doc


@api.get("/investigations/{inv_id}/replay")
async def get_replay(inv_id: str):
    doc = await db.replay.find_one({"invId": inv_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Replay not found")
    doc.pop("invId", None)
    return doc


# ---------- Decisions (writes) ----------
@api.post("/investigations/{inv_id}/decision")
async def record_decision(inv_id: str, body: DecisionIn):
    if len(body.reason.strip()) < 10:
        raise HTTPException(400, "Reason must be at least 10 characters.")
    decided_at = datetime.now(timezone.utc).isoformat()
    decision_doc = {
        "verdict": body.verdict,
        "reason": body.reason.strip(),
        "notes": body.notes or "",
        "teacherId": body.teacherId or "t_1",
        "decidedAt": decided_at,
    }
    status_map = {
        "approve": "decided",
        "dismiss": "decided",
        "escalate": "escalated",
        "override": "decided",
    }
    new_status = status_map.get(body.verdict, "in_review")
    result = await db.investigations.update_one(
        {"id": inv_id},
        {"$set": {"decision": decision_doc, "status": new_status, "lastActivity": decided_at}},
    )
    if result.matched_count == 0:
        raise HTTPException(404, "Investigation not found")
    # append audit event
    await db.audit.insert_one({
        "invId": inv_id,
        "kind": "decision",
        "verdict": body.verdict,
        "teacherId": decision_doc["teacherId"],
        "at": decided_at,
    })
    doc = await db.investigations.find_one({"id": inv_id}, {"_id": 0})
    return doc


# ---------- Bulk queue actions ----------
@api.post("/investigations/bulk")
async def bulk_action(body: BulkAction):
    if body.action not in {"escalate", "dismiss", "pin", "unpin"}:
        raise HTTPException(400, f"Unknown action: {body.action}")
    now = datetime.now(timezone.utc).isoformat()
    updated = 0
    for inv_id in body.ids:
        if body.action == "escalate":
            r = await db.investigations.update_one({"id": inv_id}, {"$set": {"status": "escalated", "lastActivity": now}})
        elif body.action == "dismiss":
            r = await db.investigations.update_one({"id": inv_id}, {"$set": {"status": "decided", "lastActivity": now, "decision": {"verdict": "dismiss", "reason": body.reason or "Bulk dismissal", "teacherId": "t_1", "decidedAt": now, "notes": ""}}})
        elif body.action == "pin":
            r = await db.investigations.update_one({"id": inv_id}, {"$set": {"pinned": True}})
        else:  # unpin
            r = await db.investigations.update_one({"id": inv_id}, {"$set": {"pinned": False}})
        if r.matched_count > 0:
            updated += 1
        await db.audit.insert_one({"invId": inv_id, "kind": "bulk", "action": body.action, "at": now})
    return {"updated": updated, "action": body.action}


# ---------- Attachments (metadata-only for prototype) ----------
@api.get("/investigations/{inv_id}/attachments")
async def list_attachments(inv_id: str):
    docs = await db.attachments.find({"invId": inv_id}, {"_id": 0}).sort("uploadedAt", -1).to_list(50)
    return docs


@api.post("/investigations/{inv_id}/attachments")
async def register_attachment(inv_id: str, body: SubmissionAttachment):
    now = datetime.now(timezone.utc).isoformat()
    doc = {
        "id": str(uuid.uuid4()),
        "invId": inv_id,
        "name": body.name,
        "size": body.size,
        "contentType": body.contentType,
        "uploadedAt": now,
        "uploadedBy": "t_1",
    }
    await db.attachments.insert_one({**doc})
    doc.pop("_id", None)
    return doc


@api.delete("/investigations/{inv_id}/attachments/{att_id}")
async def delete_attachment(inv_id: str, att_id: str):
    r = await db.attachments.delete_one({"invId": inv_id, "id": att_id})
    if r.deleted_count == 0:
        raise HTTPException(404, "Not found")
    return {"deleted": True}


# ---------- Legacy status-check (kept for template) ----------
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class StatusCheckCreate(BaseModel):
    client_name: str


@api.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    doc = status_obj.model_dump()
    doc["timestamp"] = doc["timestamp"].isoformat()
    await db.status_checks.insert_one(doc)
    return status_obj


@api.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    for c in checks:
        if isinstance(c["timestamp"], str):
            c["timestamp"] = datetime.fromisoformat(c["timestamp"])
    return checks


app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
