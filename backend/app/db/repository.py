import json
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.db.models import PredictionRecord


def save_prediction(
    session: Session,
    prediction: str,
    confidence: float,
    inference_time: float,
    model_name: str,
    probabilities: dict[str, float],
    filename: str | None = None,
    original_image_b64: str | None = None,
    processed_image_b64: str | None = None,
) -> PredictionRecord:
    record = PredictionRecord(
        prediction=prediction,
        confidence=confidence,
        inference_time=inference_time,
        model_name=model_name,
        probabilities_json=json.dumps(probabilities),
        filename=filename,
        original_image_b64=original_image_b64,
        processed_image_b64=processed_image_b64,
        created_at=datetime.now(timezone.utc),
    )
    session.add(record)
    session.commit()
    session.refresh(record)
    return record


def list_predictions(
    session: Session,
    limit: int = 100,
    offset: int = 0,
) -> list[PredictionRecord]:
    return (
        session.query(PredictionRecord)
        .order_by(PredictionRecord.created_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )


def count_predictions(session: Session) -> int:
    return session.query(PredictionRecord).count()
