from typing import List
from pydantic import BaseModel, ConfigDict


class NavigationLink(BaseModel):
    id: int
    title: str
    summary: str | None = None
    url: str | None = None
    icon_url: str | None = None
    sort_order: int
    is_admin_only: bool

    model_config = ConfigDict(from_attributes=True)


class NavigationCategory(BaseModel):
    id: int
    name: str
    description: str | None = None
    sort_order: int
    links: List[NavigationLink]
    is_admin_only: bool

    model_config = ConfigDict(from_attributes=True)


class NavigationBlogInfo(BaseModel):
    title: str
    description: str | None = None
    url: str | None = None


class NavigationFooter(BaseModel):
    text: str
    link: str | None = None


class NavigationResponse(BaseModel):
    categories: List[NavigationCategory]
    blog: NavigationBlogInfo
    record_info: str | None = None
    footer: NavigationFooter
