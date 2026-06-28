from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


_ENV_FILE = Path(__file__).resolve().parent.parent / ".env"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(_ENV_FILE),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "WBC Cell Classification API"
    app_version: str = "1.0.0"
    debug: bool = False
    log_level: str = "INFO"

    # Paths (deneme_wbc root; override via MODEL_PATH / BASE_DIR in .env or Docker)
    project_root: Path = Path(__file__).resolve().parents[2]
    model_path: Path | None = None
    base_dir: Path | None = None

    @property
    def resolved_model_path(self) -> Path:
        return self.model_path or (self.project_root / "best_resnet50.pth kopyası")

    @property
    def resolved_base_dir(self) -> Path:
        return self.base_dir or self.project_root

    image_size: int = 360
    model_display_name: str = "ResNet50-WBC"
    api_prefix: str = "/api/v1"

    cors_origins: str = "http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173"

    max_upload_size_mb: int = 10
    allowed_extensions: str = "jpg,jpeg,png"

    # PostgreSQL — varsayılan: SQLite (hızlı başlangıç için)
    database_url: str = "sqlite:///./wbc_predictions.db"

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def allowed_extensions_set(self) -> set[str]:
        return {e.strip().lower() for e in self.allowed_extensions.split(",")}


@lru_cache
def get_settings() -> Settings:
    return Settings()
