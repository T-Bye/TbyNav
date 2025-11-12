from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models.category import Category
from schemas.category_schema import CategoryCreate, CategoryUpdate, CategoryOut
from dependencies.auth import admin_required

router = APIRouter(prefix="/api/categories", tags=["categories"])

@router.get("/", response_model=List[CategoryOut])
def list_categories(db: Session = Depends(get_db)):
    stmt = select(Category).order_by(Category.sort_order.asc(), Category.id.asc())
    return db.execute(stmt).scalars().all()

@router.get("/{category_id}", response_model=CategoryOut)
def get_category(category_id: int, db: Session = Depends(get_db)):
    category = db.get(Category, category_id)
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    return category

@router.post("/", response_model=CategoryOut, status_code=201)
def create_category(payload: CategoryCreate, db: Session = Depends(get_db), _: None = Depends(admin_required)):
    stmt = select(Category).where(Category.name == payload.name)
    if db.execute(stmt).scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Category name already exists")
    next_order = payload.sort_order
    if next_order is None:
        max_order = db.scalar(select(func.max(Category.sort_order)))
        next_order = (max_order if max_order is not None else -1) + 1
    obj = Category(
        name=payload.name,
        description=payload.description,
        sort_order=next_order,
        is_admin_only=payload.is_admin_only,
    )
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@router.put("/{category_id}", response_model=CategoryOut)
def update_category(category_id: int, payload: CategoryUpdate, db: Session = Depends(get_db), _: None = Depends(admin_required)):
    obj = db.get(Category, category_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Category not found")
    if payload.name is not None:
        obj.name = payload.name
    if payload.description is not None:
        obj.description = payload.description
    if payload.sort_order is not None:
        obj.sort_order = payload.sort_order
    if payload.is_admin_only is not None:
        obj.is_admin_only = payload.is_admin_only
    db.commit()
    db.refresh(obj)
    return obj

@router.delete("/{category_id}", status_code=204)
def delete_category(category_id: int, db: Session = Depends(get_db), _: None = Depends(admin_required)):
    obj = db.get(Category, category_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Category not found")
    db.delete(obj)
    db.commit()
    return
