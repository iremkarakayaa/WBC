import logging

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.db import repository
from app.schemas.prediction import PredictionHistoryItem, PredictionHistoryResponse
from app.services.export_service import build_csv, build_pdf_history, build_pdf_single

logger = logging.getLogger(__name__)
router = APIRouter(tags=["History"])


@router.get("/history", response_model=PredictionHistoryResponse)
def get_history(
    limit: int = Query(50, ge=1, le=500),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
) -> PredictionHistoryResponse:
    records = repository.list_predictions(db, limit=limit, offset=offset)
    total = repository.count_predictions(db)
    items = [
        PredictionHistoryItem(
            id=r.id,
            prediction=r.prediction,
            confidence=r.confidence,
            inference_time=r.inference_time,
            model_name=r.model_name,
            filename=r.filename,
            created_at=r.created_at,
            probabilities=r.probabilities,
        )
        for r in records
    ]
    return PredictionHistoryResponse(total=total, items=items)


@router.get("/history/export/csv")
def export_csv(db: Session = Depends(get_db)) -> Response:
    records = repository.list_predictions(db, limit=10000)
    csv_bytes = build_csv(records)
    return Response(
        content=csv_bytes,
        media_type="text/csv",
        headers={
            "Content-Disposition": "attachment; filename=wbc_predictions.csv"
        },
    )


@router.get("/history/export/pdf")
def export_pdf_history(db: Session = Depends(get_db)) -> Response:
    records = repository.list_predictions(db, limit=10000)
    pdf_bytes = build_pdf_history(records)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": "attachment; filename=wbc_prediction_history.pdf"
        },
    )


@router.get("/history/{record_id}/pdf")
def export_pdf_single(record_id: int, db: Session = Depends(get_db)) -> Response:
    records = repository.list_predictions(db, limit=10000)
    record = next((r for r in records if r.id == record_id), None)
    if not record:
        raise HTTPException(status_code=404, detail="Kayıt bulunamadı.")
    pdf_bytes = build_pdf_single(record)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename=wbc_prediction_{record_id}.pdf"
        },
    )
