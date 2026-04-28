"""Vault item endpoints: list / create / update / delete encrypted items."""
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from typing import List

from .. import models, schemas, auth
from ..database import get_db

router = APIRouter(prefix="/api/passwords", tags=["passwords"])


@router.get("", response_model=List[schemas.VaultItemOut])
def list_items(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    items = (
        db.query(models.VaultItem)
        .filter(models.VaultItem.user_id == current_user.id)
        .order_by(models.VaultItem.updated_at.desc())
        .all()
    )
    return items


@router.post("", response_model=schemas.VaultItemOut, status_code=201)
def create_item(
    payload: schemas.VaultItemCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    item = models.VaultItem(user_id=current_user.id, **payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    auth.log_event(db, current_user.id, "ITEM_CREATE", f"Item #{item.id} ({item.website})", request)
    return item


@router.put("/{item_id}", response_model=schemas.VaultItemOut)
def update_item(
    item_id: int,
    payload: schemas.VaultItemUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    item = (
        db.query(models.VaultItem)
        .filter(models.VaultItem.id == item_id, models.VaultItem.user_id == current_user.id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")

    data = payload.model_dump(exclude_unset=True)
    for field, value in data.items():
        setattr(item, field, value)

    db.commit()
    db.refresh(item)
    auth.log_event(db, current_user.id, "ITEM_UPDATE", f"Item #{item.id}", request)
    return item


@router.delete("/{item_id}", status_code=204)
def delete_item(
    item_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    item = (
        db.query(models.VaultItem)
        .filter(models.VaultItem.id == item_id, models.VaultItem.user_id == current_user.id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    db.delete(item)
    db.commit()
    auth.log_event(db, current_user.id, "ITEM_DELETE", f"Item #{item_id}", request)
    return None
