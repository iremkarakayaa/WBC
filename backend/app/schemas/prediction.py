from datetime import datetime

from pydantic import BaseModel, Field


class PredictResponse(BaseModel):
    prediction: str
    confidence: float = Field(..., description="Güven skoru (%)")
    probabilities: dict[str, float]
    inference_time: float = Field(..., description="Saniye cinsinden")
    model_name: str
    original_image: str = Field(..., description="Base64 data URL")
    processed_image: str = Field(..., description="CLAHE sonrası base64 data URL")
    gradcam_image: str | None = Field(None, description="Grad-CAM ısı haritası base64")


class BatchPredictItem(BaseModel):
    filename: str
    prediction: str | None = None
    confidence: float | None = None
    probabilities: dict[str, float] | None = None
    inference_time: float | None = None
    gradcam_image: str | None = None
    error: str | None = None


class BatchPredictResponse(BaseModel):
    total: int
    results: list[BatchPredictItem]


class PredictionHistoryItem(BaseModel):
    id: int
    prediction: str
    confidence: float
    inference_time: float
    model_name: str
    filename: str | None
    created_at: datetime
    probabilities: dict[str, float]

    model_config = {"from_attributes": True}


class PredictionHistoryResponse(BaseModel):
    total: int
    items: list[PredictionHistoryItem]


class AnalyticsResponse(BaseModel):
    daily_counts: list[dict]
    class_distribution: dict[str, int]
    confidence_trend: list[dict]
    weekly_avg_confidence: float


class StatsResponse(BaseModel):
    total_predictions: int
    average_confidence: float
    most_predicted_cell_type: str
    system_status: str


class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
    model_name: str
    version: str


class ErrorResponse(BaseModel):
    detail: str
