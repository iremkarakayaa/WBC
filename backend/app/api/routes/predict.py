import logging
from typing import Annotated

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile
from sqlalchemy.orm import Session

from app.api.deps import get_db, get_prediction_service
from app.schemas.prediction import (
    BatchPredictResponse,
    ErrorResponse,
    PredictResponse,
)
from app.services.prediction_service import PredictionService

logger = logging.getLogger(__name__)
router = APIRouter(tags=["Prediction"])


@router.post(
    "/predict",
    response_model=PredictResponse,
    responses={400: {"model": ErrorResponse}, 500: {"model": ErrorResponse}, 503: {"model": ErrorResponse}},
    summary="WBC hücre sınıflandırması",
)
async def predict(
    file: UploadFile = File(..., description="JPG, JPEG veya PNG görüntü"),
    gradcam: bool = Query(False, description="Grad-CAM ısı haritası üret"),
    service: PredictionService = Depends(get_prediction_service),
    db: Session = Depends(get_db),
) -> PredictResponse:
    try:
        return await service.predict_from_upload(file, db=db, gradcam=gradcam)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        logger.exception("Prediction failed")
        raise HTTPException(status_code=500, detail="Beklenmeyen hata.") from exc


@router.post(
    "/predict/batch",
    response_model=BatchPredictResponse,
    responses={400: {"model": ErrorResponse}, 503: {"model": ErrorResponse}},
    summary="Çoklu görüntü tahmin",
)
async def predict_batch(
    files: Annotated[list[UploadFile], File(description="Birden fazla görüntü")],
    service: PredictionService = Depends(get_prediction_service),
    db: Session = Depends(get_db),
) -> BatchPredictResponse:
    if not files:
        raise HTTPException(status_code=400, detail="En az bir dosya gerekli.")
    if len(files) > 20:
        raise HTTPException(status_code=400, detail="En fazla 20 dosya gönderilebilir.")
    try:
        return await service.batch_predict(files, db=db)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        logger.exception("Batch prediction failed")
        raise HTTPException(status_code=500, detail="Beklenmeyen hata.") from exc
