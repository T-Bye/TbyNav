from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models.setting import Setting
from schemas.setting_schema import SettingCreate, SettingUpdate, SettingOut
from dependencies.auth import admin_required

router = APIRouter(prefix="/api/settings", tags=["settings"])

@router.get("/", response_model=List[SettingOut])
def list_settings(db: Session = Depends(get_db), _: None = Depends(admin_required)):
    stmt = select(Setting).order_by(Setting.id.desc())
    return db.execute(stmt).scalars().all()

@router.get("/{setting_id}", response_model=SettingOut)
def get_setting(setting_id: int, db: Session = Depends(get_db), _: None = Depends(admin_required)):
    obj = db.get(Setting, setting_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Setting not found")
    return obj

@router.post("/", response_model=SettingOut, status_code=201)
def create_setting(payload: SettingCreate, db: Session = Depends(get_db), _: None = Depends(admin_required)):
    stmt = select(Setting).where(Setting.key == payload.key)
    if db.execute(stmt).scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Setting key already exists")
    obj = Setting(**payload.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@router.put("/{setting_id}", response_model=SettingOut)
def update_setting(setting_id: int, payload: SettingUpdate, db: Session = Depends(get_db), _: None = Depends(admin_required)):
    obj = db.get(Setting, setting_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Setting not found")
    data = payload.model_dump(exclude_unset=True)
    for k, v in data.items():
        setattr(obj, k, v)
    db.commit()
    db.refresh(obj)
    return obj

@router.delete("/{setting_id}", status_code=204)
def delete_setting(setting_id: int, db: Session = Depends(get_db), _: None = Depends(admin_required)):
    obj = db.get(Setting, setting_id)
    if not obj:
        raise HTTPException(status_code=404, detail="Setting not found")
    db.delete(obj)
    db.commit()
    return
