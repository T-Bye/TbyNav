from pydantic import BaseModel, Field, ConfigDict

class CategoryBase(BaseModel):
    name: str = Field(..., max_length=50)
    description: str | None = None
    is_admin_only: bool = False


class CategoryCreate(CategoryBase):
    sort_order: int | None = None

class CategoryUpdate(BaseModel):
    name: str | None = Field(None, max_length=50)
    description: str | None = None
    sort_order: int | None = None
    is_admin_only: bool | None = None

class CategoryOut(CategoryBase):
    id: int
    sort_order: int

    model_config = ConfigDict(from_attributes=True)
