from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict

class ContentBase(BaseModel):
    title: str = Field(..., max_length=200)
    slug: str | None = None
    summary: str | None = None
    body: str | None = None
    category_id: int | None = None
    author_id: int | None = None
    url: str | None = Field(None, max_length=500)
    icon_url: str | None = Field(None, max_length=500)
    is_admin_only: bool = False

class ContentCreate(ContentBase):
    sort_order: int | None = None

class ContentUpdate(BaseModel):
    title: str | None = Field(None, max_length=200)
    slug: str | None = None
    summary: str | None = None
    body: str | None = None
    category_id: int | None = None
    author_id: int | None = None
    url: str | None = Field(None, max_length=500)
    icon_url: str | None = Field(None, max_length=500)
    is_admin_only: bool | None = None
    sort_order: int | None = None

class ContentOut(ContentBase):
    id: int
    created_at: datetime
    updated_at: datetime
    sort_order: int

    model_config = ConfigDict(from_attributes=True)
