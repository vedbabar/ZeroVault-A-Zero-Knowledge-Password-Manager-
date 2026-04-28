"""Auth endpoints: signup, login, salt lookup, current user."""
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session

from .. import models, schemas, auth
from ..database import get_db

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/signup", response_model=schemas.TokenResponse, status_code=status.HTTP_201_CREATED)
def signup(payload: schemas.UserSignup, request: Request, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(models.User.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    user = models.User(
        email=payload.email,
        hashed_auth=auth.hash_value(payload.auth_hash),
        enc_salt=payload.enc_salt,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    auth.log_event(db, user.id, "SIGNUP", "User created account", request)

    token = auth.create_access_token({"sub": str(user.id)})
    return schemas.TokenResponse(access_token=token, user=schemas.UserOut.model_validate(user))


@router.post("/salt", response_model=schemas.SaltLookup)
def get_salt(email: str, db: Session = Depends(get_db)):
    """Public endpoint: client needs the salt to re-derive the auth hash before login.

    To avoid email enumeration, return a deterministic dummy salt for unknown emails.
    Client will fail at the login step instead.
    """
    user = db.query(models.User).filter(models.User.email == email).first()
    if not user:
        # Deterministic dummy so a non-existent email returns a stable response
        import hashlib
        dummy = hashlib.sha256(f"dummy-salt:{email}".encode()).hexdigest()[:32]
        return schemas.SaltLookup(enc_salt=dummy)
    return schemas.SaltLookup(enc_salt=user.enc_salt)


@router.post("/login", response_model=schemas.TokenResponse)
def login(payload: schemas.UserLogin, request: Request, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == payload.email).first()
    if not user or not auth.verify_value(payload.auth_hash, user.hashed_auth):
        if user:
            auth.log_event(db, user.id, "LOGIN_FAIL", "Bad credentials", request)
        raise HTTPException(status_code=401, detail="Invalid email or password")

    auth.log_event(db, user.id, "LOGIN_SUCCESS", "User logged in", request)
    token = auth.create_access_token({"sub": str(user.id)})
    return schemas.TokenResponse(access_token=token, user=schemas.UserOut.model_validate(user))


@router.get("/me", response_model=schemas.UserOut)
def me(current_user: models.User = Depends(auth.get_current_user)):
    return current_user
