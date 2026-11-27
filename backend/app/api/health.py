"""Health check and system status endpoints."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.db import get_db
from app.core.config import settings

router = APIRouter()


@router.get("/health/db")
async def database_health(db: Session = Depends(get_db)):
    """Check database connectivity."""
    try:
        db.execute(text("SELECT 1"))
        return {"status": "healthy", "database": "connected"}
    except Exception as e:
        return {"status": "unhealthy", "database": "disconnected", "error": str(e)}


@router.get("/health/quantum")
async def quantum_health():
    """Check quantum simulation capabilities."""
    try:
        from qiskit import __version__ as qiskit_version
        from qiskit_aer import __version__ as aer_version
        
        return {
            "status": "healthy",
            "qiskit_version": qiskit_version,
            "qiskit_aer_version": aer_version,
        }
    except Exception as e:
        return {"status": "unhealthy", "error": str(e)}
