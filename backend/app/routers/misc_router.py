"""Read-only audit logs + a server-side proxy to the HIBP k-anonymity range API.

We proxy HIBP server-side rather than letting the browser hit it directly,
to keep the user's IP/network metadata out of HIBP's logs.
"""
import httpx
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from .. import models, schemas, auth
from ..database import get_db

router = APIRouter(prefix="/api", tags=["misc"])


@router.get("/logs", response_model=List[schemas.AuditLogOut])
def get_logs(
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    logs = (
        db.query(models.AuditLog)
        .filter(models.AuditLog.user_id == current_user.id)
        .order_by(models.AuditLog.created_at.desc())
        .limit(min(limit, 200))
        .all()
    )
    return logs


@router.post("/breach-check", response_model=schemas.BreachCheckResponse)
async def breach_check(
    payload: schemas.BreachCheckRequest,
    current_user: models.User = Depends(auth.get_current_user),
):
    """Forward a SHA-1 prefix to HIBP's range API.

    The client SHA-1's the password locally and only sends the first 5 hex chars.
    HIBP returns a list of 'SUFFIX:COUNT' lines; the client checks if its own
    suffix appears in the list. The server never sees the password.
    """
    prefix = payload.sha1_prefix.upper()
    if len(prefix) != 5 or not all(c in "0123456789ABCDEF" for c in prefix):
        raise HTTPException(status_code=400, detail="Invalid SHA-1 prefix")

    url = f"https://api.pwnedpasswords.com/range/{prefix}"
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            resp = await client.get(url, headers={"Add-Padding": "true"})
            resp.raise_for_status()
    except httpx.HTTPError as e:
        raise HTTPException(status_code=502, detail=f"Upstream breach service error: {e}")

    suffixes = [line.strip() for line in resp.text.splitlines() if line.strip()]
    return schemas.BreachCheckResponse(suffixes=suffixes)
