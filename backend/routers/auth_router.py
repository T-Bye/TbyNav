from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import or_, select
from sqlalchemy.orm import Session
from database import get_db
from models.user import User
from utils.security import verify_password, hash_password
from utils.auth import create_access_token
from dependencies.auth import get_current_user
from schemas.user_schema import UserOut

router = APIRouter(prefix="/api/auth", tags=["auth"])

@router.post("/login")
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    stmt = select(User).where(or_(User.username == form_data.username, User.email == form_data.username))
    user = db.execute(stmt).scalar_one_or_none()
    if not user or not verify_password(form_data.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Incorrect username or password")
    token = create_access_token({"sub": str(user.id), "username": user.username, "is_admin": user.is_admin})
    return {"access_token": token, "token_type": "bearer"}

@router.get("/me", response_model=UserOut)
def me(current_user: User = Depends(get_current_user)):
    if not current_user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return current_user

@router.post("/register", response_model=UserOut, status_code=201)
def register(payload: dict, db: Session = Depends(get_db)):
    required = {"username", "email", "password"}
    if not required.issubset(payload.keys()):
        raise HTTPException(status_code=400, detail="username, email, password are required")
    stmt = select(User).where(or_(User.username == payload["username"], User.email == payload["email"]))
    if db.execute(stmt).scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Username or email already exists")
    user = User(
        username=payload["username"],
        email=payload["email"],
        password_hash=hash_password(payload["password"]),
        is_admin=False
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user
