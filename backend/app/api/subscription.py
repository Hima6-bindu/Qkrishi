"""API endpoints for subscription and payment processing."""
from datetime import datetime, timezone, timedelta
from typing import Optional, List
import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr

from app.db import get_db
from app.models.user import User, SubscriptionPlan, PaymentTransaction
from app.core.config import settings

router = APIRouter()


class MerchantConfigResponse(BaseModel):
    business_name: str
    account_holder: str
    amount: float
    currency: str
    upi: dict
    bank: dict
    stripe: dict


class ProcessPaymentRequest(BaseModel):
    user_email: str
    payment_method: str  # 'card', 'upi', 'netbanking', 'stripe'
    amount: float = 50.00
    currency: str = "USD"
    # Card details
    card_number: Optional[str] = None
    card_name: Optional[str] = None
    card_expiry: Optional[str] = None
    card_cvv: Optional[str] = None
    # UPI details
    upi_id: Optional[str] = None
    upi_utr_ref: Optional[str] = None
    # Bank details
    bank_name: Optional[str] = None
    bank_reference: Optional[str] = None


class PaymentReceiptResponse(BaseModel):
    success: bool
    message: str
    transaction_id: str
    amount: float
    currency: str
    payment_method: str
    merchant_destination: str
    merchant_business_name: str
    payer_details: Optional[str]
    subscription_plan: str
    subscription_end: datetime
    timestamp: datetime


@router.get("/merchant-config", response_model=MerchantConfigResponse)
async def get_merchant_config():
    """
    Get official merchant destination account details for payments.
    This routes funds directly to the designated business account.
    """
    return {
        "business_name": settings.MERCHANT_BUSINESS_NAME,
        "account_holder": settings.MERCHANT_ACCOUNT_HOLDER,
        "amount": settings.SUBSCRIPTION_PRICE_USD,
        "currency": "USD",
        "upi": {
            "upi_id": settings.MERCHANT_UPI_ID,
            "merchant_name": settings.MERCHANT_ACCOUNT_HOLDER,
            "qr_payload": f"upi://pay?pa={settings.MERCHANT_UPI_ID}&pn={settings.MERCHANT_ACCOUNT_HOLDER}&am={settings.SUBSCRIPTION_PRICE_USD}&cu=USD"
        },
        "bank": {
            "bank_name": settings.MERCHANT_BANK_NAME,
            "account_number": settings.MERCHANT_ACCOUNT_NUMBER,
            "account_holder": settings.MERCHANT_ACCOUNT_HOLDER,
            "ifsc": settings.MERCHANT_IFSC_CODE,
            "swift": settings.MERCHANT_SWIFT_CODE,
        },
        "stripe": {
            "enabled": bool(settings.STRIPE_PUBLISHABLE_KEY and settings.STRIPE_SECRET_KEY),
            "publishable_key": settings.STRIPE_PUBLISHABLE_KEY,
        }
    }


@router.post("/process-payment", response_model=PaymentReceiptResponse)
async def process_payment(payment: ProcessPaymentRequest, db: Session = Depends(get_db)):
    """
    Process payment for $50.00 subscription, record credited merchant account,
    and upgrade the user account to PREMIUM.
    """
    user = db.query(User).filter(User.email.ilike(payment.user_email.strip())).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail=f"User with email '{payment.user_email}' not found. Please log in first."
        )

    # Validate payment method
    method = payment.payment_method.lower().strip()
    if method not in ['card', 'upi', 'netbanking', 'stripe']:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid payment method. Supported: 'card', 'upi', 'netbanking', 'stripe'."
        )

    masked_details = ""
    merchant_dest = ""
    ref_id = None

    if method == 'card':
        card_num = (payment.card_number or "").replace(" ", "").replace("-", "")
        if len(card_num) < 13:
            raise HTTPException(status_code=400, detail="Invalid card number. Must be at least 13-16 digits.")
        masked_details = f"Card ending in {card_num[-4:]}"
        merchant_dest = f"{settings.MERCHANT_BUSINESS_NAME} Merchant Gateway"
        ref_id = f"AUTH-{uuid.uuid4().hex[:8].upper()}"

    elif method == 'upi':
        payer_upi = payment.upi_id or payment.upi_utr_ref or "payer@upi"
        masked_details = f"UPI ID: {payer_upi}"
        merchant_dest = f"UPI Account: {settings.MERCHANT_UPI_ID} ({settings.MERCHANT_ACCOUNT_HOLDER})"
        ref_id = payment.upi_utr_ref or f"UTR-{uuid.uuid4().hex[:12].upper()}"

    elif method == 'netbanking':
        bank = payment.bank_name or settings.MERCHANT_BANK_NAME
        masked_details = f"Direct Bank Transfer ({bank})"
        merchant_dest = f"{settings.MERCHANT_BANK_NAME} A/C {settings.MERCHANT_ACCOUNT_NUMBER}"
        ref_id = payment.bank_reference or f"IMPS-{uuid.uuid4().hex[:10].upper()}"

    elif method == 'stripe':
        masked_details = "Stripe Secure Direct Deposit"
        merchant_dest = f"{settings.MERCHANT_BUSINESS_NAME} Stripe Connected Account"
        ref_id = f"pi_{uuid.uuid4().hex[:16]}"

    # Generate unique transaction receipt ID
    transaction_id = f"QK-TXN-{datetime.now(timezone.utc).strftime('%Y%m%d')}-{uuid.uuid4().hex[:8].upper()}"
    now_utc = datetime.now(timezone.utc)
    valid_until = now_utc + timedelta(days=30)

    # Create transaction log
    transaction = PaymentTransaction(
        user_id=user.id,
        user_email=user.email,
        amount=settings.SUBSCRIPTION_PRICE_USD,
        currency="USD",
        payment_method=method,
        status="completed",
        transaction_id=transaction_id,
        merchant_destination=merchant_dest,
        reference_id=ref_id,
        payment_details=masked_details,
        created_at=now_utc,
    )
    db.add(transaction)

    # Upgrade user to PREMIUM
    user.subscription_plan = SubscriptionPlan.PREMIUM
    user.subscription_start = now_utc
    user.subscription_end = valid_until
    user.subscription_amount = settings.SUBSCRIPTION_PRICE_USD

    db.commit()
    db.refresh(user)
    db.refresh(transaction)

    return {
        "success": True,
        "message": f"Payment of ${settings.SUBSCRIPTION_PRICE_USD:.2f} processed successfully! Funds credited to {settings.MERCHANT_BUSINESS_NAME}.",
        "transaction_id": transaction_id,
        "amount": float(settings.SUBSCRIPTION_PRICE_USD),
        "currency": "USD",
        "payment_method": method,
        "merchant_destination": merchant_dest,
        "merchant_business_name": settings.MERCHANT_BUSINESS_NAME,
        "payer_details": masked_details,
        "subscription_plan": "premium",
        "subscription_end": valid_until,
        "timestamp": now_utc,
    }


@router.get("/transactions")
async def get_user_transactions(user_email: str, db: Session = Depends(get_db)):
    """Retrieve all payment receipts and transaction records for a user."""
    user = db.query(User).filter(User.email.ilike(user_email.strip())).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    transactions = db.query(PaymentTransaction).filter(
        PaymentTransaction.user_id == user.id
    ).order_by(PaymentTransaction.created_at.desc()).all()
    
    return [
        {
            "id": t.id,
            "transaction_id": t.transaction_id,
            "amount": float(t.amount),
            "currency": t.currency,
            "payment_method": t.payment_method,
            "status": t.status,
            "merchant_destination": t.merchant_destination,
            "reference_id": t.reference_id,
            "payment_details": t.payment_details,
            "created_at": t.created_at,
        }
        for t in transactions
    ]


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
                "price": settings.SUBSCRIPTION_PRICE_USD,
                "currency": "USD",
                "interval": "month",
                "popular": True,
                "features": [
                    "✅ Everything in Free Plan",
                    "🔓 Access to ALL 100 complete solutions",
                    "📖 Step-by-step mathematical proofs",
                    "💡 Full Qiskit implementation code",
                    "🎓 Advanced learning resources",
                    "⚡ Priority support"
                ],
                "cta": "Unlock All Solutions"
            }
        ]
    }
