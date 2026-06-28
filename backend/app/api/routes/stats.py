from collections import Counter

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_classifier_optional, get_db
from app.db import repository
from app.schemas.prediction import HealthResponse, StatsResponse
from app.config import get_settings

router = APIRouter(tags=["System"])


@router.get("/stats", response_model=StatsResponse)
def get_stats(db: Session = Depends(get_db)) -> StatsResponse:
    classifier = get_classifier_optional()
    status = "Online" if classifier and classifier.is_loaded else "Degraded"

    records = repository.list_predictions(db, limit=10000)
    total = len(records)
    avg_conf = round(sum(r.confidence for r in records) / total, 2) if total else 0.0
    most_common = Counter(r.prediction for r in records).most_common(1)
    top_class = most_common[0][0] if most_common else "—"

    return StatsResponse(
        total_predictions=total,
        average_confidence=avg_conf,
        most_predicted_cell_type=top_class,
        system_status=status,
    )


@router.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    settings = get_settings()
    classifier = get_classifier_optional()
    loaded = bool(classifier and classifier.is_loaded)
    return HealthResponse(
        status="healthy" if loaded else "unhealthy",
        model_loaded=loaded,
        model_name=settings.model_display_name,
        version=settings.app_version,
    )
