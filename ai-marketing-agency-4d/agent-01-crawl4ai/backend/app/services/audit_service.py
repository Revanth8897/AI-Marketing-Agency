from sqlalchemy.orm import Session
from app.db.models import BrandAudit
from app.schemas.audit_schema import AuditCreateRequest

def create_audit_record(db: Session, payload: AuditCreateRequest) -> BrandAudit:
    """
    Foundation service layer.
    Next stage: Plug in Agent 01 (Web Scraper / Search / LLM) right here.
    """
    clean_input = payload.target_input.strip()
    clean_location = (payload.location or "Not specified").strip()

    # Placeholder output demonstrating clean End-to-End Frontend -> Backend -> DB flow
    summary = (
        f"Received request for '{clean_input}' in location '{clean_location}'. "
        f"Stored successfully in database. Ready to connect Agent 01 pipeline."
    )

    record = BrandAudit(
        target_input=clean_input,
        location=clean_location,
        status="completed",
        summary=summary,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record

def list_audit_records(db: Session, limit: int = 20) -> tuple[int, list[BrandAudit]]:
    total = db.query(BrandAudit).count()
    items = db.query(BrandAudit).order_by(BrandAudit.created_at.desc()).limit(limit).all()
    return total, items

def delete_audit_record(db: Session, audit_id: int) -> bool:
    record = db.query(BrandAudit).filter(BrandAudit.id == audit_id).first()
    if not record:
        return False
    db.delete(record)
    db.commit()
    return True
