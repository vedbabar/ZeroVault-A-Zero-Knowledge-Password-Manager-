"""Pydantic schemas for request/response validation."""
from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from typing import Optional


# ---------- Auth ----------
class UserSignup(BaseModel):
    email: EmailStr
    # Client-derived auth hash (NOT the plaintext master password)
    auth_hash: str = Field(..., min_length=20, max_length=512)
    # Salt the client will reuse to derive the encryption key
    enc_salt: str = Field(..., min_length=16, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    auth_hash: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserOut"


class UserOut(BaseModel):
    id: int
    email: EmailStr
    enc_salt: str
    created_at: datetime

    class Config:
        from_attributes = True


# Returned BEFORE login so the client can reproduce the encryption key derivation
class SaltLookup(BaseModel):
    enc_salt: str


# ---------- Vault items ----------
class VaultItemCreate(BaseModel):
    website: str = Field(..., min_length=1, max_length=255)
    username: str = Field(..., min_length=1, max_length=255)
    tag: Optional[str] = Field(None, max_length=64)
    notes_meta: Optional[str] = Field(None, max_length=255)
    ciphertext: str  # base64
    iv: str  # base64


class VaultItemUpdate(BaseModel):
    website: Optional[str] = None
    username: Optional[str] = None
    tag: Optional[str] = None
    notes_meta: Optional[str] = None
    ciphertext: Optional[str] = None
    iv: Optional[str] = None


class VaultItemOut(BaseModel):
    id: int
    website: str
    username: str
    tag: Optional[str]
    notes_meta: Optional[str]
    ciphertext: str
    iv: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ---------- Audit logs ----------
class AuditLogOut(BaseModel):
    id: int
    action: str
    detail: Optional[str]
    ip_address: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


# ---------- Breach check ----------
class BreachCheckRequest(BaseModel):
    # First 5 chars of SHA-1 hash (k-anonymity, never the password itself)
    sha1_prefix: str = Field(..., min_length=5, max_length=5)


class BreachCheckResponse(BaseModel):
    suffixes: list[str]  # remaining 35 chars + count of each suffix matched


TokenResponse.model_rebuild()
