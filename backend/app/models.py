from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import JSON, Column
from sqlmodel import Field, SQLModel


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class Motorcycle(SQLModel, table=True):
    slug: str = Field(primary_key=True)
    name: str
    year: int
    category: str
    base_price: int
    tagline: str
    summary: str
    specs: dict = Field(default_factory=dict, sa_column=Column(JSON))


class Colour(SQLModel, table=True):
    slug: str = Field(primary_key=True)
    model_slug: str = Field(foreign_key="motorcycle.slug", index=True)
    name: str
    primary: str
    secondary: str
    accent: str
    price_delta: int = 0


class Accessory(SQLModel, table=True):
    slug: str = Field(primary_key=True)
    model_slug: str = Field(foreign_key="motorcycle.slug", index=True)
    name: str
    category: str = Field(index=True)
    price: int
    mrp: Optional[int] = None
    brand: str = "TRIUMPH"
    part_number: Optional[str] = None
    description: str = ""
    featured: bool = False
    aftermarket: bool = False
    indicative: bool = True
    visual: Optional[str] = None
    replaces: Optional[str] = None
    warning: Optional[str] = None
    source_url: Optional[str] = None
    image: Optional[str] = None
    compatibility: Optional[str] = None
    availability: Optional[str] = None
    highlights: list = Field(default_factory=list, sa_column=Column(JSON))
    specs: dict = Field(default_factory=dict, sa_column=Column(JSON))
    fitted_images: dict = Field(default_factory=dict, sa_column=Column(JSON))


class Pack(SQLModel, table=True):
    slug: str = Field(primary_key=True)
    model_slug: str = Field(foreign_key="motorcycle.slug", index=True)
    name: str
    description: str
    discount_pct: int = 0
    featured: bool = False
    accessory_slugs: list = Field(default_factory=list, sa_column=Column(JSON))
    fitted_images: dict = Field(default_factory=dict, sa_column=Column(JSON))


class Build(SQLModel, table=True):
    code: str = Field(primary_key=True)
    model_slug: str = Field(foreign_key="motorcycle.slug")
    colour_slug: str
    pack_slugs: list = Field(default_factory=list, sa_column=Column(JSON))
    accessory_slugs: list = Field(default_factory=list, sa_column=Column(JSON))
    total: int
    created_at: datetime = Field(default_factory=utcnow)


class Enquiry(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str
    email: str
    phone: str
    city: str
    build_code: Optional[str] = None
    message: str = ""
    created_at: datetime = Field(default_factory=utcnow)
