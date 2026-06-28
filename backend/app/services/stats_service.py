from collections import Counter
from threading import Lock


class StatsService:
    def __init__(self) -> None:
        self._lock = Lock()
        self._total = 0
        self._confidence_sum = 0.0
        self._predictions: Counter[str] = Counter()

    def record(self, prediction: str, confidence: float) -> None:
        with self._lock:
            self._total += 1
            self._confidence_sum += confidence
            self._predictions[prediction] += 1

    def get_stats(self, system_status: str = "Online") -> dict:
        with self._lock:
            total = self._total
            avg = (self._confidence_sum / total) if total > 0 else 0.0
            most = (
                self._predictions.most_common(1)[0][0]
                if self._predictions
                else "—"
            )
            return {
                "total_predictions": total,
                "average_confidence": round(avg, 2),
                "most_predicted_cell_type": most,
                "system_status": system_status,
            }
