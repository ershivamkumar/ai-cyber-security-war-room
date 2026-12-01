import os
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text

from backend.app.database import get_db, engine
from backend.app.ml.inference import XGB_PATH, ISO_PATH, inference_engine

router = APIRouter(prefix="/api/health", tags=["Health"])


@router.get("")
def health_check(db: Session = Depends(get_db)):
    db_status = "ok"
    try:
        db.execute(text("SELECT 1"))
    except Exception as e:
        db_status = f"error: {str(e)}"

    xgb_loaded = inference_engine.xgb_model is not None or os.path.exists(XGB_PATH)
    iso_loaded = inference_engine.iso_model is not None or os.path.exists(ISO_PATH)

    return {
        "status": "healthy" if db_status == "ok" else "degraded",
        "database": db_status,
        "database_dialect": engine.dialect.name,
        "models": {
            "xgboost_detector": "loaded" if xgb_loaded else "missing",
            "isolation_forest": "loaded" if iso_loaded else "missing"
        },
        "services": {
            "ingestion": "active",
            "correlation_engine": "active",
            "risk_engine": "active",
            "mitre_service": "active",
            "ai_analyst": "rag_active"
        }
    }
