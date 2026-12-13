import re
import secrets
from contextlib import asynccontextmanager
from dataclasses import asdict
from typing import Optional

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator
from sqlmodel import Session, select

from .db import get_session, init_db
from .models import Accessory, Build, Colour, Enquiry, Motorcycle, Pack
from .pricing import quote


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title="TRIUMPH Motorcycles API", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

CATEGORY_ORDER = ["FEATURED", "LUGGAGE", "COMFORT", "ELECTRICAL", "PERFORMANCE",
                  "PROTECTION", "STYLING", "SECURITY", "GARAGE"]


# ---------- schemas ----------
class BuildIn(BaseModel):
    model_slug: str
    colour_slug: str
    pack_slugs: list[str] = Field(default_factory=list, max_length=10)
    accessory_slugs: list[str] = Field(default_factory=list, max_length=60)


class EnquiryIn(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: str = Field(max_length=120)
    phone: str = Field(max_length=20)
    city: str = Field(min_length=2, max_length=60)
    build_code: Optional[str] = Field(default=None, max_length=12)
    message: str = Field(default="", max_length=1000)

    @field_validator("email")
    @classmethod
    def _email(cls, v: str) -> str:
        if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", v):
            raise ValueError("Enter a valid email address")
        return v.lower()

    @field_validator("phone")
    @classmethod
    def _phone(cls, v: str) -> str:
        digits = re.sub(r"\D", "", v)
        if not 10 <= len(digits) <= 13:
            raise ValueError("Enter a valid phone number")
        return digits


# ---------- routes ----------
@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/models", response_model=list[Motorcycle])
def list_models(session: Session = Depends(get_session)):
    return session.exec(select(Motorcycle)).all()


@app.get("/api/models/{slug}")
def get_model(slug: str, session: Session = Depends(get_session)):
    m = session.get(Motorcycle, slug)
    if not m:
        raise HTTPException(404, "Model not found")
    colours = session.exec(select(Colour).where(Colour.model_slug == slug)).all()
    return {**m.model_dump(), "colours": [c.model_dump() for c in colours]}


@app.get("/api/models/{slug}/accessories")
def list_accessories(slug: str, category: Optional[str] = Query(default=None),
                     q: Optional[str] = Query(default=None, max_length=60),
                     session: Session = Depends(get_session)):
    if not session.get(Motorcycle, slug):
        raise HTTPException(404, "Model not found")
    items = session.exec(select(Accessory).where(Accessory.model_slug == slug)).all()
    if category:
        cat = category.upper()
        items = [a for a in items if (a.featured if cat == "FEATURED" else a.category == cat)]
    if q:
        ql = q.lower()
        items = [a for a in items if ql in a.name.lower() or ql in a.description.lower() or ql in a.brand.lower()]
    counts = {c: 0 for c in CATEGORY_ORDER}
    for a in session.exec(select(Accessory).where(Accessory.model_slug == slug)).all():
        counts[a.category] += 1
        if a.featured:
            counts["FEATURED"] += 1
    return {"categories": [{"name": c, "count": counts[c]} for c in CATEGORY_ORDER],
            "items": [a.model_dump() for a in items]}


@app.get("/api/models/{slug}/packs")
def list_packs(slug: str, session: Session = Depends(get_session)):
    packs = session.exec(select(Pack).where(Pack.model_slug == slug)).all()
    acc = {a.slug: a for a in session.exec(select(Accessory).where(Accessory.model_slug == slug))}
    out = []
    for p in packs:
        gross = sum(acc[s].price for s in p.accessory_slugs)
        out.append({**p.model_dump(), "gross": gross,
                    "price": round(gross * (100 - p.discount_pct) / 100),
                    "items": [{"slug": s, "name": acc[s].name, "price": acc[s].price, "image": acc[s].image} for s in p.accessory_slugs]})
    return out


@app.post("/api/quote")
def post_quote(body: BuildIn, session: Session = Depends(get_session)):
    return asdict(quote(session, body.model_slug, body.colour_slug, body.pack_slugs, body.accessory_slugs))


@app.post("/api/builds", status_code=201)
def create_build(body: BuildIn, session: Session = Depends(get_session)):
    q = quote(session, body.model_slug, body.colour_slug, body.pack_slugs, body.accessory_slugs)
    code = secrets.token_hex(3).upper()
    while session.get(Build, code):
        code = secrets.token_hex(3).upper()
    b = Build(code=code, model_slug=q.model_slug, colour_slug=q.colour_slug,
              pack_slugs=q.pack_slugs, accessory_slugs=q.accessory_slugs, total=q.total)
    session.add(b)
    session.commit()
    return {"code": code, **asdict(q)}


@app.get("/api/builds/{code}")
def get_build(code: str, session: Session = Depends(get_session)):
    b = session.get(Build, code.upper())
    if not b:
        raise HTTPException(404, "Build not found")
    q = quote(session, b.model_slug, b.colour_slug, b.pack_slugs, b.accessory_slugs)
    return {"code": b.code, "created_at": b.created_at, **asdict(q)}


@app.post("/api/enquiries", status_code=201)
def create_enquiry(body: EnquiryIn, session: Session = Depends(get_session)):
    if body.build_code and not session.get(Build, body.build_code.upper()):
        raise HTTPException(422, "Unknown build code")
    e = Enquiry(**body.model_dump())
    session.add(e)
    session.commit()
    session.refresh(e)
    return {"id": e.id, "message": "Thanks! A TRIUMPH dealer will contact you shortly."}


# ---------- serve the built React app (production mode) ----------
from pathlib import Path  # noqa: E402

from fastapi.responses import FileResponse  # noqa: E402
from fastapi.staticfiles import StaticFiles  # noqa: E402

DIST = Path(__file__).resolve().parents[2] / "frontend" / "dist"
if DIST.exists():
    app.mount("/assets", StaticFiles(directory=DIST / "assets"), name="assets")

    @app.get("/{path:path}", include_in_schema=False)
    def spa(path: str):
        if path.startswith("api/"):
            raise HTTPException(404)
        f = DIST / path
        if path and f.is_file():
            return FileResponse(f)
        return FileResponse(DIST / "index.html")
