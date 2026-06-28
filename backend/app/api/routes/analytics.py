import logging
from collections import defaultdict
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.db import repository
from app.schemas.prediction import AnalyticsResponse

logger = logging.getLogger(__name__)
router = APIRouter(tags=["Analytics"])


@router.get("/analytics", response_model=AnalyticsResponse)
def get_analytics(db: Session = Depends(get_db)) -> AnalyticsResponse:
    records = repository.list_predictions(db, limit=10000)

    # Son 7 günlük günlük tahmin sayısı
    today = datetime.now(timezone.utc).date()
    daily: dict[str, int] = {}
    for i in range(6, -1, -1):
        d = (today - timedelta(days=i)).isoformat()
        daily[d] = 0

    for r in records:
        dt = r.created_at
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        d = dt.date().isoformat()
        if d in daily:
            daily[d] += 1

    daily_counts = [{"date": d, "count": c} for d, c in daily.items()]

    # Sınıf dağılımı
    class_dist: dict[str, int] = defaultdict(int)
    for r in records:
        class_dist[r.prediction] += 1

    # Güven trendi (son 20 tahmin)
    recent = records[:20]
    confidence_trend = [
        {
            "id": r.id,
            "confidence": r.confidence,
            "prediction": r.prediction,
            "date": r.created_at.isoformat(),
        }
        for r in reversed(recent)
    ]

    # Haftalık ortalama güven
    week_ago = datetime.now(timezone.utc) - timedelta(days=7)
    week_records = [
        r for r in records
        if (r.created_at.replace(tzinfo=timezone.utc) if r.created_at.tzinfo is None else r.created_at) >= week_ago
    ]
    weekly_avg = (
        sum(r.confidence for r in week_records) / len(week_records)
        if week_records else 0.0
    )

    return AnalyticsResponse(
        daily_counts=daily_counts,
        class_distribution=dict(class_dist),
        confidence_trend=confidence_trend,
        weekly_avg_confidence=round(weekly_avg, 2),
    )
