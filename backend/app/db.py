import os

from sqlalchemy import inspect, text
from sqlmodel import Session, SQLModel, create_engine, select

from . import seed_data
from .models import Accessory, Colour, Motorcycle, Pack

DATABASE_URL = os.getenv("TRIUNPH_DB_URL", "sqlite:///./TRIUNPH.db")

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})


# Bump when the catalogue schema or seed data changes; an older local DB is rebuilt on startup.
SEED_VERSION = "7-luggage-grips-images"


def _stored_version(eng) -> "str | None":
    if "meta" not in inspect(eng).get_table_names():
        return None
    with eng.connect() as c:
        row = c.execute(text("SELECT value FROM meta WHERE key='seed_version'")).fetchone()
    return row[0] if row else None


def init_db(eng=None) -> None:
    eng = eng or engine
    if _stored_version(eng) != SEED_VERSION:
        SQLModel.metadata.drop_all(eng)
        with eng.begin() as c:
            c.execute(text("DROP TABLE IF EXISTS meta"))
    SQLModel.metadata.create_all(eng)
    with eng.begin() as c:
        c.execute(text("CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT)"))
        c.execute(text("INSERT OR REPLACE INTO meta (key, value) VALUES ('seed_version', :v)"), {"v": SEED_VERSION})
    with Session(eng) as session:
        if session.exec(select(Motorcycle)).first():
            return
        for m in seed_data.MODELS:
            session.add(Motorcycle(**m))
            for c in seed_data.COLOURS:
                session.add(Colour(model_slug=m["slug"], **c))
            for a in seed_data.ACCESSORIES:
                session.add(Accessory(model_slug=m["slug"], **a))
            for p in seed_data.PACKS:
                session.add(Pack(model_slug=m["slug"], **p))
        session.commit()


def get_session():
    with Session(engine) as session:
        yield session
