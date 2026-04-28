"""SQLAlchemy ORM models for users, vault items, and audit logs."""
from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Text, func
from sqlalchemy.orm import relationship
from .database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)

    # auth_hash is bcrypt(client_derived_auth_hash). Plaintext master password
    # never reaches the server.
    hashed_auth = Column(String, nullable=False)

    # Salt used by the client to derive the AES encryption key from the master
    # password via PBKDF2. Salt is not secret.
    enc_salt = Column(String, nullable=False)

    created_at = Column(DateTime, server_default=func.now())

    vault_items = relationship("VaultItem", back_populates="owner", cascade="all, delete-orphan")
    audit_logs = relationship("AuditLog", back_populates="user", cascade="all, delete-orphan")


class VaultItem(Base):
    __tablename__ = "vault_items"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)

    # Plaintext metadata (searchable). Not sensitive.
    website = Column(String, nullable=False)
    username = Column(String, nullable=False)
    tag = Column(String, nullable=True)  # personal / work / etc
    notes_meta = Column(String, nullable=True)  # short label only

    # Encrypted blob. Server cannot decrypt this.
    ciphertext = Column(Text, nullable=False)
    iv = Column(String, nullable=False)  # base64

    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    owner = relationship("User", back_populates="vault_items")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    action = Column(String, nullable=False)  # LOGIN_SUCCESS, LOGIN_FAIL, ITEM_CREATE, etc.
    detail = Column(String, nullable=True)
    ip_address = Column(String, nullable=True)
    created_at = Column(DateTime, server_default=func.now())

    user = relationship("User", back_populates="audit_logs")
