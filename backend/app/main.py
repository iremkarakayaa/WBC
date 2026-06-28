import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.deps import init_classifier
from app.api.routes import analytics, auth, history, predict, stats
from app.db.base import create_tables
from app.config import get_settings
from app.utils.logging_config import setup_logging

logger = logging.getLogger(__name__)


def _seed_admin() -> None:
    """Veritabanında hiç kullanıcı yoksa varsayılan admin oluşturur."""
    from app.db.base import get_session_factory
    from app.db import user_repository
    from app.utils.security import hash_password

    Session = get_session_factory()
    db = Session()
    try:
        if not user_repository.get_by_email(db, "admin@wbc.lab"):
            user_repository.create_user(
                session=db,
                name="Admin",
                email="admin@wbc.lab",
                hashed_password=hash_password("admin123"),
            )
            logger.info("Varsayılan admin kullanıcısı oluşturuldu: admin@wbc.lab / admin123")
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    setup_logging(settings.log_level)
    logger.info("WBC API başlatılıyor...")
    try:
        create_tables()
        logger.info("Veritabanı tabloları hazır.")
        _seed_admin()
    except Exception:
        logger.exception("DB başlatılamadı.")
    try:
        init_classifier(settings)
        logger.info("Model başarıyla yüklendi.")
    except Exception:
        logger.exception("Model yüklenemedi — /predict kullanılamayabilir.")
    yield
    logger.info("WBC API kapatılıyor.")


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description="White Blood Cell Classification System — REST API",
        lifespan=lifespan,
        docs_url="/docs",
        redoc_url="/redoc",
        openapi_url="/openapi.json",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    prefix = settings.api_prefix
    app.include_router(auth.router, prefix=prefix)
    app.include_router(predict.router, prefix=prefix)
    app.include_router(stats.router, prefix=prefix)
    app.include_router(history.router, prefix=prefix)
    app.include_router(analytics.router, prefix=prefix)

    @app.get("/", tags=["Root"])
    def root():
        return {
            "message": settings.app_name,
            "docs": "/docs",
            "health": f"{prefix}/health",
        }

    return app


app = create_app()
