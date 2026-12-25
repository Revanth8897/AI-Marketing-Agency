from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.schemas.audit_schema import AuditCreateRequest, AuditResponse, AuditListResponse
from app.services.audit_service import (
    create_audit_record,
    list_audit_records,
    delete_audit_record,
)

router = APIRouter(prefix="/api/v1/audits", tags=["Brand Audits (Foundation)"])

@router.post("", response_model=AuditResponse, summary="Submit a brand URL or keyword")
def submit_audit(payload: AuditCreateRequest, db: Session = Depends(get_db)):
    return create_audit_record(db, payload)

@router.get("", response_model=AuditListResponse, summary="List saved audit requests from DB")
def get_audits(limit: int = Query(default=20, ge=1, le=100), db: Session = Depends(get_db)):
    total, items = list_audit_records(db, limit=limit)
    return AuditListResponse(total=total, items=items)

@router.delete("/{audit_id}", summary="Delete an audit record by ID")
def remove_audit(audit_id: int, db: Session = Depends(get_db)):
    deleted = delete_audit_record(db, audit_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Audit record not found")
    return {"message": f"Audit record {audit_id} deleted successfully"}
