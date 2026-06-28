import logging
from pathlib import Path

import numpy as np
import torch
import torch.nn as nn
from PIL import Image
from torchvision import models, transforms

from app.config import Settings
from app.utils.class_labels import to_display_name

logger = logging.getLogger(__name__)


class WBCClassifier:
    """Singleton-style ResNet50 WBC classifier loaded once at startup."""

    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.class_names: list[str] = []
        self._model: nn.Module | None = None
        self._preprocess = transforms.Compose(
            [
                transforms.Resize((settings.image_size, settings.image_size)),
                transforms.ToTensor(),
                transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
            ]
        )

    def _load_class_names(self) -> list[str]:
        split_train = self.settings.resolved_base_dir / "split_dataset" / "train"
        if not split_train.exists():
            raise FileNotFoundError(f"Sınıf klasörleri bulunamadı: {split_train}")
        names = sorted([p.name for p in split_train.iterdir() if p.is_dir()])
        if not names:
            raise RuntimeError(f"Sınıf klasörü boş: {split_train}")
        return names

    def _build_model(self, num_classes: int) -> nn.Module:
        model = models.resnet50(weights=None)
        for p in model.parameters():
            p.requires_grad = False
        model.fc = nn.Sequential(
            nn.Linear(model.fc.in_features, 512),
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(512, num_classes),
        )
        return model.to(self.device)

    def load(self) -> None:
        model_path: Path = self.settings.resolved_model_path
        if not model_path.exists():
            raise FileNotFoundError(f"Model dosyası bulunamadı: {model_path}")

        self.class_names = self._load_class_names()
        logger.info("Sınıflar yüklendi: %s", self.class_names)

        model = self._build_model(len(self.class_names))
        try:
            state = torch.load(model_path, map_location=self.device, weights_only=True)
        except TypeError:
            state = torch.load(model_path, map_location=self.device)
        model.load_state_dict(state)
        model.eval()
        self._model = model
        logger.info("Model yüklendi (%s) — cihaz: %s", model_path.name, self.device)

    @property
    def is_loaded(self) -> bool:
        return self._model is not None

    def predict(self, processed_rgb: np.ndarray) -> tuple[str, float, dict[str, float]]:
        if self._model is None:
            raise RuntimeError("Model henüz yüklenmedi.")

        pil = Image.fromarray(processed_rgb.astype(np.uint8))
        tensor = self._preprocess(pil).unsqueeze(0).to(self.device)

        with torch.no_grad():
            logits = self._model(tensor)
            probs = torch.softmax(logits, dim=1)[0]

        prob_map: dict[str, float] = {}
        for idx, internal in enumerate(self.class_names):
            display = to_display_name(internal)
            prob_map[display] = round(float(probs[idx].item()) * 100, 2)

        top_idx = int(torch.argmax(probs).item())
        top_internal = self.class_names[top_idx]
        top_display = to_display_name(top_internal)
        confidence = prob_map[top_display]

        return top_display, confidence, prob_map
