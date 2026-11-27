from fastapi import APIRouter
from app.api import problems, circuits, health, subscription, auth

api_router = APIRouter()

# Include sub-routers
api_router.include_router(health.router, tags=["health"])
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(problems.router, prefix="/problems", tags=["problems"])
api_router.include_router(circuits.router, prefix="/circuits", tags=["circuits"])
api_router.include_router(subscription.router, prefix="/subscription", tags=["subscription"])

__all__ = ["api_router"]
