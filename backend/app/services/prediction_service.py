import logging
import time

from fastapi import UploadFile
from sqlalchemy.orm import Session

from app.config import Settings
from app.db import repository
from app.models.wbc_classifier import WBCClassifier
from app.schemas.prediction import BatchPredictItem, BatchPredictResponse, PredictResponse
from app.services.stats_service import StatsService
from app.utils.clahe import apply_clahe_rgb_from_bytes
from app.utils.gradcam import generate_gradcam, gradcam_to_base64
from app.utils.image_encoding import bytes_to_base64_data_url, ndarray_to_base64_jpeg

logger = logging.getLogger(__name__)


class PredictionService:
    def __init__(
        self,
        classifier: WBCClassifier,
        stats: StatsService,
        settings: Settings,
    ) -> None:
        self.classifier = classifier
        self.stats = stats
        self.settings = settings

    def _validate_file(self, filename: str | None) -> None:
        if not filename:
            raise ValueError("Dosya adı bulunamadı.")
        ext = filename.rsplit(".", 1)[-1].lower()
        if ext not in self.settings.allowed_extensions_set:
            allowed = ", ".join(sorted(self.settings.allowed_extensions_set))
            raise ValueError(f"Desteklenmeyen format. İzin verilen: {allowed.upper()}")

    async def predict_from_upload(
        self,
        file: UploadFile,
        db: Session | None = None,
        gradcam: bool = False,
    ) -> PredictResponse:
        self._validate_file(file.filename)
        raw_bytes = await file.read()
        max_bytes = self.settings.max_upload_size_mb * 1024 * 1024
        if len(raw_bytes) > max_bytes:
            raise ValueError(f"Dosya çok büyük. Maksimum {self.settings.max_upload_size_mb} MB.")
        if not raw_bytes:
            raise ValueError("Boş dosya yüklendi.")
        if not self.classifier.is_loaded:
            raise RuntimeError("Model yüklenmedi.")

        start = time.perf_counter()
        processed_rgb = apply_clahe_rgb_from_bytes(raw_bytes)
        prediction, confidence, probabilities = self.classifier.predict(processed_rgb)
        inference_time = round(time.perf_counter() - start, 3)

        mime = "image/png" if file.filename and file.filename.lower().endswith(".png") else "image/jpeg"
        original_b64 = bytes_to_base64_data_url(raw_bytes, mime=mime)
        processed_b64 = ndarray_to_base64_jpeg(processed_rgb)

        gradcam_b64: str | None = None
        if gradcam and self.classifier._model is not None:
            # En yüksek olasılıklı sınıfın indeksini bul
            # class_names küçük harf, probabilities başlık olabilir → normalize
            top_idx = 0
            try:
                top_class_name = max(probabilities, key=lambda k: probabilities[k])
                norm_map = {c.lower(): i for i, c in enumerate(self.classifier.class_names)}
                top_idx = norm_map.get(top_class_name.lower(), 0)
            except Exception:
                top_idx = 0
            try:
                overlay = generate_gradcam(
                    model=self.classifier._model,
                    processed_rgb=processed_rgb,
                    target_class_idx=top_idx,
                    image_size=self.settings.image_size,
                    device=self.classifier.device,
                )
                gradcam_b64 = gradcam_to_base64(overlay)
            except Exception:
                logger.exception("Grad-CAM üretilemedi — tahmin devam ediyor.")

        self.stats.record(prediction, confidence)
        if db is not None:
            try:
                repository.save_prediction(
                    session=db,
                    prediction=prediction,
                    confidence=confidence,
                    inference_time=inference_time,
                    model_name=self.settings.model_display_name,
                    probabilities=probabilities,
                    filename=file.filename,
                    original_image_b64=original_b64,
                    processed_image_b64=processed_b64,
                )
            except Exception:
                logger.exception("DB kayıt hatası.")

        logger.info("Tahmin: %s (%.2f%%) — %.3fs", prediction, confidence, inference_time)
        return PredictResponse(
            prediction=prediction,
            confidence=confidence,
            probabilities=probabilities,
            inference_time=inference_time,
            model_name=self.settings.model_display_name,
            original_image=original_b64,
            processed_image=processed_b64,
            gradcam_image=gradcam_b64,
        )

    async def batch_predict(
        self,
        files: list[UploadFile],
        db: Session | None = None,
    ) -> BatchPredictResponse:
        results: list[BatchPredictItem] = []
        for file in files:
            try:
                self._validate_file(file.filename)
                raw_bytes = await file.read()
                if not raw_bytes:
                    raise ValueError("Boş dosya.")

                start = time.perf_counter()
                processed_rgb = apply_clahe_rgb_from_bytes(raw_bytes)
                prediction, confidence, probabilities = self.classifier.predict(processed_rgb)
                inference_time = round(time.perf_counter() - start, 3)

                self.stats.record(prediction, confidence)
                if db is not None:
                    try:
                        repository.save_prediction(
                            session=db,
                            prediction=prediction,
                            confidence=confidence,
                            inference_time=inference_time,
                            model_name=self.settings.model_display_name,
                            probabilities=probabilities,
                            filename=file.filename,
                        )
                    except Exception:
                        logger.exception("Batch DB kayıt hatası.")

                results.append(BatchPredictItem(
                    filename=file.filename or "unknown",
                    prediction=prediction,
                    confidence=confidence,
                    probabilities=probabilities,
                    inference_time=inference_time,
                ))
            except Exception as exc:
                results.append(BatchPredictItem(
                    filename=file.filename or "unknown",
                    error=str(exc),
                ))

        return BatchPredictResponse(total=len(results), results=results)
