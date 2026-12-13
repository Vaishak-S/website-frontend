import pytest
from fastapi.testclient import TestClient
from sqlalchemy.pool import StaticPool
from sqlmodel import Session, create_engine

from app import db
from app.main import app, get_session

AKRA = "akrapovic-racing-line-titanium"


@pytest.fixture()
def client():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    db.init_db(engine)

    def _session():
        with Session(engine) as s:
            yield s

    app.dependency_overrides[get_session] = _session
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


def test_model_and_colours(client):
    r = client.get("/api/models/daytona-660")
    assert r.status_code == 200
    body = r.json()
    assert body["base_price"] == 988400
    assert len(body["colours"]) == 3
    assert body["specs"]["Engine"]["Capacity"] == "660 cc"


def test_unknown_model_404(client):
    assert client.get("/api/models/nope").status_code == 404


def test_akrapovic_listed_under_performance_and_featured(client):
    perf = client.get("/api/models/daytona-660/accessories", params={"category": "performance"}).json()
    assert AKRA in [a["slug"] for a in perf["items"]]
    akra0 = next(a for a in perf["items"] if a["slug"] == AKRA)
    assert akra0["mrp"] == 225654 and akra0["part_number"] == "S-T6R2-CQTBL_P-HF1593"
    assert akra0["image"] and akra0["fitted_images"] == {}  # accessories show the item only, never the bike
    assert akra0["specs"]["Weight saving"].startswith("3.3 kg")
    feat = client.get("/api/models/daytona-660/accessories", params={"category": "FEATURED"}).json()
    akra = next(a for a in feat["items"] if a["slug"] == AKRA)
    assert akra["price"] == 168369 and akra["aftermarket"] and not akra["indicative"]
    counts = {c["name"]: c["count"] for c in perf["categories"]}
    assert "RACE KIT" not in counts and counts["PERFORMANCE"] == 2 and counts["FEATURED"] == 2


def test_race_kit_pack(client):
    packs = {p["slug"]: p for p in client.get("/api/models/daytona-660/packs").json()}
    rk = packs["race-kit"]
    assert rk["accessory_slugs"] == [AKRA, "quickshifter", "seat-cowl"] and rk["featured"]
    assert set(rk["fitted_images"]) == {"satin-graphite", "carnival-red", "cosmic-yellow"}
    assert rk["gross"] == 168369 + 38500 + 14900 and rk["price"] == round(rk["gross"] * 0.95)
    assert all(i["image"] for i in rk["items"])  # every Race Kit item has a product image


def test_product_images(client):
    items = {a["slug"]: a for a in client.get("/api/models/daytona-660/accessories").json()["items"]}
    for slug in ["akrapovic-racing-line-titanium", "quickshifter", "seat-cowl", "heated-grips", "tank-bag", "tail-pack"]:
        assert items[slug]["image"], slug


def test_search(client):
    r = client.get("/api/models/daytona-660/accessories", params={"q": "titanium"}).json()
    assert [a["slug"] for a in r["items"]] == [AKRA]


def test_quote_with_exhaust(client):
    r = client.post("/api/quote", json={"model_slug": "daytona-660", "colour_slug": "carnival-red",
                                       "accessory_slugs": [AKRA]})
    assert r.status_code == 200
    assert r.json()["total"] == 988400 + 168369


def test_pack_dedupes_and_discounts(client):
    # Akrapovic is inside the Race Kit, so selecting both must not double-charge
    r = client.post("/api/quote", json={"model_slug": "daytona-660", "colour_slug": "cosmic-yellow",
                                       "pack_slugs": ["race-kit"], "accessory_slugs": [AKRA, AKRA]}).json()
    gross = 168369 + 38500 + 14900
    assert r["packs_price"] == round(gross * 0.95)
    assert r["accessories_price"] == 0
    assert r["total"] == 988400 + round(gross * 0.95)


def test_invalid_inputs(client):
    bad_colour = client.post("/api/quote", json={"model_slug": "daytona-660", "colour_slug": "pink"})
    assert bad_colour.status_code == 422
    bad_acc = client.post("/api/quote", json={"model_slug": "daytona-660", "colour_slug": "carnival-red",
                                             "accessory_slugs": ["rocket-boosters"]})
    assert bad_acc.status_code == 422


def test_build_roundtrip_and_enquiry(client):
    created = client.post("/api/builds", json={"model_slug": "daytona-660", "colour_slug": "satin-graphite",
                                              "accessory_slugs": [AKRA, "seat-cowl"]})
    assert created.status_code == 201
    code = created.json()["code"]
    fetched = client.get(f"/api/builds/{code.lower()}").json()
    assert fetched["total"] == 988400 + 168369 + 14900
    enq = client.post("/api/enquiries", json={"name": "Test Rider", "email": "Rider@Example.com",
                                             "phone": "+91 98765 43210", "city": "Kochi", "build_code": code})
    assert enq.status_code == 201
    bad = client.post("/api/enquiries", json={"name": "X Y", "email": "nope", "phone": "1", "city": "Kochi"})
    assert bad.status_code == 422
