"""Server-side pricing. The client never decides the total."""

from dataclasses import dataclass, field

from fastapi import HTTPException
from sqlmodel import Session, select

from .models import Accessory, Colour, Motorcycle, Pack


@dataclass
class Quote:
    model_slug: str
    colour_slug: str
    pack_slugs: list[str]
    accessory_slugs: list[str]
    base_price: int
    colour_price: int
    packs_price: int
    accessories_price: int
    total: int
    lines: list[dict] = field(default_factory=list)


def _dedupe(items: list[str]) -> list[str]:
    seen, out = set(), []
    for i in items:
        if i not in seen:
            seen.add(i)
            out.append(i)
    return out


def quote(session: Session, model_slug: str, colour_slug: str,
          pack_slugs: list[str], accessory_slugs: list[str]) -> Quote:
    model = session.get(Motorcycle, model_slug)
    if not model:
        raise HTTPException(404, f"Unknown model '{model_slug}'")

    colour = session.get(Colour, colour_slug)
    if not colour or colour.model_slug != model_slug:
        raise HTTPException(422, f"Colour '{colour_slug}' is not offered for {model.name}")

    pack_slugs = _dedupe(pack_slugs)
    accessory_slugs = _dedupe(accessory_slugs)

    accessories = {
        a.slug: a for a in session.exec(select(Accessory).where(Accessory.model_slug == model_slug))
    }
    packs = {p.slug: p for p in session.exec(select(Pack).where(Pack.model_slug == model_slug))}

    for s in pack_slugs:
        if s not in packs:
            raise HTTPException(422, f"Unknown pack '{s}'")
    for s in accessory_slugs:
        if s not in accessories:
            raise HTTPException(422, f"Unknown accessory '{s}'")

    lines: list[dict] = [{"kind": "model", "slug": model.slug, "name": f"{model.name} {model.year}", "price": model.base_price}]
    lines.append({"kind": "colour", "slug": colour.slug, "name": colour.name, "price": colour.price_delta})

    covered: set[str] = set()
    packs_price = 0
    for s in pack_slugs:
        p = packs[s]
        items = [i for i in p.accessory_slugs if i not in covered]
        gross = sum(accessories[i].price for i in items)
        price = round(gross * (100 - p.discount_pct) / 100)
        covered.update(items)
        packs_price += price
        lines.append({"kind": "pack", "slug": p.slug, "name": p.name, "price": price, "includes": items, "saving": gross - price})

    acc_price = 0
    for s in accessory_slugs:
        if s in covered:
            continue  # already supplied by a selected pack
        a = accessories[s]
        acc_price += a.price
        lines.append({"kind": "accessory", "slug": a.slug, "name": a.name, "price": a.price})

    total = model.base_price + colour.price_delta + packs_price + acc_price
    return Quote(model_slug, colour_slug, pack_slugs, accessory_slugs,
                 model.base_price, colour.price_delta, packs_price, acc_price, total, lines)
