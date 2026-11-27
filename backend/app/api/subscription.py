"""API endpoints for subscription management."""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timedelta

router = APIRouter()


class SubscriptionCheckRequest(BaseModel):
    user_email: Optional[str] = None
    session_token: Optional[str] = None


class SubscriptionCheckResponse(BaseModel):
    has_subscription: bool
    plan: str
    status: str
    message: Optional[str] = None


class UpgradeRequest(BaseModel):
    email: str
    payment_method: str = "demo"  # In production: stripe, paypal, etc.
    amount: float = 50.0


class UpgradeResponse(BaseModel):
    success: bool
    message: str
    subscription_plan: str
    valid_until: Optional[datetime] = None


@router.post("/check", response_model=SubscriptionCheckResponse)
async def check_subscription(request: SubscriptionCheckRequest):
    """
    Check if user has an active subscription.
    For demo purposes, returns free status.
    In production, this would check database with authentication.
    """
    # Demo mode - always return free
    return SubscriptionCheckResponse(
        has_subscription=False,
        plan="free",
        status="active",
        message="Upgrade to Premium ($50) to unlock all solutions"
    )


@router.post("/upgrade", response_model=UpgradeResponse)
async def upgrade_subscription(request: UpgradeRequest):
    """
    Upgrade user to premium subscription.
    For demo purposes, simulates a successful upgrade.
    In production, this would:
    1. Process payment via Stripe/PayPal
    2. Update user record in database
    3. Send confirmation email
    """
    if request.amount < 50:
        raise HTTPException(
            status_code=400,
            detail="Premium subscription requires $50 payment"
        )
    
    # Simulate successful upgrade
    valid_until = datetime.now() + timedelta(days=30)
    
    return UpgradeResponse(
        success=True,
        message=f"Successfully upgraded to Premium! You now have access to all problem solutions.",
        subscription_plan="premium",
        valid_until=valid_until
    )


@router.get("/plans")
async def get_subscription_plans():
    """Get available subscription plans."""
    return {
        "plans": [
            {
                "id": "free",
                "name": "Free Plan",
                "price": 0,
                "currency": "USD",
                "interval": "forever",
                "features": [
                    "Access to all 100 problems",
                    "Problem statements and descriptions",
                    "Hamiltonian and initial states",
                    "Circuit editor and simulator",
                    "Progressive hints system",
                    "Verification and feedback"
                ],
                "limitations": [
                    "🔒 Full solutions locked"
                ]
            },
            {
                "id": "premium",
                "name": "Premium Plan",
                "price": 50,
                "currency": "USD",
                "interval": "month",
                "popular": True,
                "features": [
                    "✅ Everything in Free Plan",
                    "🔓 Access to ALL complete solutions",
                    "📖 Step-by-step solution explanations",
                    "💡 Circuit implementation details",
                    "🎓 Advanced learning resources",
                    "⚡ Priority support"
                ],
                "cta": "Unlock All Solutions"
            }
        ]
    }
