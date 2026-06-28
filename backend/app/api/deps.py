from functools import lru_cache
from typing import Generator

from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.db.base import get_session_factory
from app.models.wbc_classifier import WBCClassifier
from app.services.prediction_service import PredictionService
from app.services.stats_service import StatsService

_classifier: WBCClassifier | None = None
_stats: StatsService | None = None


def init_classifier(settings: Settings) -> WBCClassifier:
    global _classifier
    _classifier = WBCClassifier(settings)
    _classifier.load()
    return _classifier


def get_classifier_optional() -> WBCClassifier | None:
    return _classifier


def get_classifier() -> WBCClassifier:
    if _classifier is None or not _classifier.is_loaded:
        raise RuntimeError("Model yüklenmedi.")
    return _classifier


@lru_cache
def get_stats_service() -> StatsService:
    global _stats
    if _stats is None:
        _stats = StatsService()
    return _stats


def get_db() -> Generator[Session, None, None]:
    SessionLocal = get_session_factory()
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_prediction_service() -> PredictionService:
    return PredictionService(
        classifier=get_classifier(),
        stats=get_stats_service(),
        settings=get_settings(),
    )
