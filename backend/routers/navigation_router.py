from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session
from database import get_db
from models.category import Category
from models.content import Content
from models.setting import Setting
from schemas.navigation_schema import (
    NavigationResponse,
    NavigationCategory,
    NavigationLink,
    NavigationBlogInfo,
    NavigationFooter,
)
from dependencies.auth import get_current_user_optional


router = APIRouter(prefix="/api/navigation", tags=["navigation"])


@router.get("/", response_model=NavigationResponse)
def fetch_navigation(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user_optional),
) -> NavigationResponse:
    is_admin = bool(current_user and current_user.is_admin)

    category_stmt = select(Category).order_by(Category.sort_order.asc(), Category.id.asc())
    if not is_admin:
        category_stmt = category_stmt.where(Category.is_admin_only.is_(False))
    categories = db.execute(category_stmt).scalars().all()

    if categories:
        content_stmt = (
            select(Content)
            .where(Content.category_id.in_([cat.id for cat in categories]))
            .order_by(Content.category_id.asc(), Content.sort_order.asc(), Content.id.asc())
        )
        if not is_admin:
            content_stmt = content_stmt.where(Content.is_admin_only.is_(False))
        contents = db.execute(content_stmt).scalars().all()
    else:
        contents = []

    content_by_category: dict[int, list[NavigationLink]] = {}
    for content in contents:
        if content.category_id is None:
            continue
        content_by_category.setdefault(content.category_id, []).append(
            NavigationLink(
                id=content.id,
                title=content.title,
                summary=content.summary,
                url=content.url,
                icon_url=content.icon_url,
                sort_order=content.sort_order,
                is_admin_only=content.is_admin_only,
            )
        )

    category_payload = [
        NavigationCategory(
            id=category.id,
            name=category.name,
            description=category.description,
            sort_order=category.sort_order,
            links=content_by_category.get(category.id, []),
            is_admin_only=category.is_admin_only,
        )
        for category in categories
    ]

    settings_rows = db.execute(select(Setting)).scalars().all()
    settings_map = {item.key: item.value for item in settings_rows}
    blog = NavigationBlogInfo(
        title=settings_map.get("blog_title") or "我的导航",
        description=settings_map.get("blog_description") or "精选站点集合",
        url=settings_map.get("blog_url") or "",
    )

    footer = NavigationFooter(
        text=settings_map.get("footer_text") or "© 2024 Material You Navigation. All rights reserved.",
        link=settings_map.get("footer_link"),
    )

    return NavigationResponse(
        categories=category_payload,
        blog=blog,
        record_info=settings_map.get("record_info"),
        footer=footer,
    )
