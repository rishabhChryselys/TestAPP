"""Pydantic schemas (request / response models)."""

from pydantic import BaseModel, EmailStr


# ──────────────────────────────────────────────
# Item schemas
# ──────────────────────────────────────────────
class ItemBase(BaseModel):
    title: str
    description: str | None = None


class ItemCreate(ItemBase):
    pass


class ItemUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    is_active: bool | None = None


class ItemResponse(ItemBase):
    id: int
    is_active: bool

    model_config = {"from_attributes": True}


# ──────────────────────────────────────────────
# User schemas
# ──────────────────────────────────────────────
class UserBase(BaseModel):
    username: str
    email: str  # use EmailStr if email-validator is installed


class UserCreate(UserBase):
    pass


class UserResponse(UserBase):
    id: int
    is_active: bool

    model_config = {"from_attributes": True}
