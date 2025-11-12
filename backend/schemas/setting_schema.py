from pydantic import BaseModel, Field, ConfigDict

class SettingBase(BaseModel):
    key: str = Field(..., max_length=100)
    value: str | None = None

class SettingCreate(SettingBase):
    pass

class SettingUpdate(BaseModel):
    key: str | None = Field(None, max_length=100)
    value: str | None = None

class SettingOut(SettingBase):
    id: int

    model_config = ConfigDict(from_attributes=True)
