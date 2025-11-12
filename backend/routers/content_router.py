from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models.content import Content
from models.category import Category
from models.user import User
from schemas.content_schema import ContentCreate, ContentUpdate, ContentOut
from dependencies.auth import admin_required

router = APIRouter(prefix="/api/contents", tags=["contents"])

@router.get("/", response_model=List[ContentOut])
def list_contents(
    category_id: int | None = None,
    admin_only: bool | None = None,
    db: Session = Depends(get_db),
):
    stmt = select(Content)
    if category_id is not None:
        stmt = stmt.where(Content.category_id == category_id)
    if admin_only is not None:
        stmt = stmt.where(Content.is_admin_only == admin_only)
    stmt = stmt.order_by(Content.sort_order.asc(), Content.id.asc())
    return db.execute(stmt).scalars().all()

@router.get("/{content_id}", response_model=ContentOut)
def get_content(content_id: int, db: Session = Depends(get_db)):
    obj = db.get(Content, content_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Content not found")
    return obj

@router.post("/", response_model=ContentOut, status_code=201)
def create_content(payload: ContentCreate, db: Session = Depends(get_db), _: None = Depends(admin_required)):
    if payload.category_id is not None and not db.get(Category, payload.category_id):
        raise HTTPException(status_code=400, detail="category_id does not exist")
    if payload.author_id is not None and not db.get(User, payload.author_id):
        raise HTTPException(status_code=400, detail="author_id does not exist")
    data = payload.model_dump()
    sort_order = data.pop("sort_order")
    if sort_order is None:
        stmt = select(func.max(Content.sort_order))
        if payload.category_id is not None:
            stmt = stmt.where(Content.category_id == payload.category_id)
        max_order = db.scalar(stmt)
        sort_order = (max_order if max_order is not None else -1) + 1
    obj = Content(**data, sort_order=sort_order)
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@router.put("/{content_id}", response_model=ContentOut)
def update_content(content_id: int, payload: ContentUpdate, db: Session = Depends(get_db), _: None = Depends(admin_required)):
    obj = db.get(Content, content_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Content not found")
    data = payload.model_dump(exclude_unset=True)
    for k, v in data.items():
        setattr(obj, k, v)
    db.commit()
    db.refresh(obj)
    return obj

@router.delete("/{content_id}", status_code=204)
def delete_content(content_id: int, db: Session = Depends(get_db), _: None = Depends(admin_required)):
    obj = db.get(Content, content_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Content not found")
    db.delete(obj)
    db.commit()
    return
