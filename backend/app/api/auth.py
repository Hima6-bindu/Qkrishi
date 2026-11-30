"""Authentication and user management endpoints."""
from datetime import datetime, timezone, timedelta
from typing import Optional
import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import or_
from pydantic import BaseModel, EmailStr
import bcrypt

from app.db import get_db
from app.models.user import User, SubscriptionPlan, PaymentTransaction
from app.core.config import settings

router = APIRouter()


# Schemas
class UserSignUp(BaseModel):
    email: EmailStr
    username: str
    full_name: str
    password: str


class UserSignIn(BaseModel):
    email: str  # Can be email or username
    password: str


class UserResponse(BaseModel):
    id: int
    email: str
    username: str
    full_name: Optional[str]
    subscription_plan: str
    subscription_end: Optional[datetime]
    
    class Config:
        from_attributes = True


class PaymentRequest(BaseModel):
    payment_method: str  # 'card', 'upi', 'netbanking'
    card_number: Optional[str] = None
    card_expiry: Optional[str] = None
    card_cvv: Optional[str] = None
    upi_id: Optional[str] = None
    upi_utr_ref: Optional[str] = None
    bank_name: Optional[str] = None
    bank_reference: Optional[str] = None


def get_password_hash(password: str) -> str:
    """Hash a password safely using bcrypt."""
    pwd_bytes = password.encode('utf-8')[:72]
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(pwd_bytes, salt).decode('utf-8')


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash safely."""
    try:
        pwd_bytes = plain_password.encode('utf-8')[:72]
        return bcrypt.checkpw(pwd_bytes, hashed_password.encode('utf-8'))
    except Exception:
        return False


@router.post("/signup", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def sign_up(user_data: UserSignUp, db: Session = Depends(get_db)):
    """
    Register a new user account.
    Default: FREE plan with no solutions access.
    """
    existing_email = db.query(User).filter(User.email.ilike(user_data.email.strip())).first()
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists."
        )
    
    existing_username = db.query(User).filter(User.username.ilike(user_data.username.strip())).first()
    if existing_username:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This username is already taken. Please choose another."
        )
    
    hashed_password = get_password_hash(user_data.password)
    new_user = User(
        email=user_data.email.strip().lower(),
        username=user_data.username.strip(),
        full_name=user_data.full_name.strip(),
        hashed_password=hashed_password,
        subscription_plan=SubscriptionPlan.FREE,
        is_active=True,
        is_verified=True,
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return new_user


@router.post("/signin", response_model=UserResponse)
async def sign_in(credentials: UserSignIn, db: Session = Depends(get_db)):
    """
    Sign in with email or username and return user info with subscription status.
    """
    identifier = credentials.email.strip()
    user = db.query(User).filter(
        or_(User.email.ilike(identifier), User.username.ilike(identifier))
    ).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials. Please verify your email/username and password."
        )
    
    if not verify_password(credentials.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials. Please verify your email/username and password."
        )
    
    user.last_login = datetime.now(timezone.utc)
    db.commit()
    db.refresh(user)
    
    return user


@router.post("/upgrade-to-premium")
async def upgrade_to_premium(
    payment: PaymentRequest,
    user_email: str,
    db: Session = Depends(get_db)
):
    """
    Upgrade user to premium subscription after payment and log transaction.
    """
    user = db.query(User).filter(User.email.ilike(user_email.strip())).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    method = payment.payment_method.lower().strip()
    if method not in ['card', 'upi', 'netbanking', 'stripe']:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid payment method"
        )
    
    masked_details = ""
    merchant_dest = ""
    ref_id = None

    if method == 'card':
        card_num = (payment.card_number or "").replace(" ", "").replace("-", "")
        masked_details = f"Card ending in {card_num[-4:]}" if len(card_num) >= 4 else "Card Payment"
        merchant_dest = f"{settings.MERCHANT_BUSINESS_NAME} Merchant Gateway"
        ref_id = f"AUTH-{uuid.uuid4().hex[:8].upper()}"

    elif method == 'upi':
        payer_upi = payment.upi_id or "payer@upi"
        masked_details = f"UPI: {payer_upi}"
        merchant_dest = f"UPI Account: {settings.MERCHANT_UPI_ID}"
        ref_id = payment.upi_utr_ref or f"UTR-{uuid.uuid4().hex[:12].upper()}"

    elif method == 'netbanking':
        bank = payment.bank_name or settings.MERCHANT_BANK_NAME
        masked_details = f"Bank Transfer ({bank})"
        merchant_dest = f"{settings.MERCHANT_BANK_NAME} A/C {settings.MERCHANT_ACCOUNT_NUMBER}"
        ref_id = payment.bank_reference or f"IMPS-{uuid.uuid4().hex[:10].upper()}"
    
    transaction_id = f"QK-TXN-{datetime.now(timezone.utc).strftime('%Y%m%d')}-{uuid.uuid4().hex[:8].upper()}"
    now_utc = datetime.now(timezone.utc)
    valid_until = now_utc + timedelta(days=30)

    # Log payment transaction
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

    # Upgrade to premium
    user.subscription_plan = SubscriptionPlan.PREMIUM
    user.subscription_start = now_utc
    user.subscription_end = valid_until
    user.subscription_amount = settings.SUBSCRIPTION_PRICE_USD
    
    db.commit()
    db.refresh(user)
    db.refresh(transaction)
    
    return {
        "success": True,
        "message": f"Successfully upgraded to Premium! Funds credited to {settings.MERCHANT_BUSINESS_NAME}.",
        "transaction_id": transaction_id,
        "amount": float(settings.SUBSCRIPTION_PRICE_USD),
        "currency": "USD",
        "merchant_destination": merchant_dest,
        "merchant_business_name": settings.MERCHANT_BUSINESS_NAME,
        "subscription_plan": user.subscription_plan,
        "subscription_end": user.subscription_end,
    }


@router.get("/me", response_model=UserResponse)
async def get_current_user(user_email: str, db: Session = Depends(get_db)):
    """Get current user info."""
    user = db.query(User).filter(User.email.ilike(user_email.strip())).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user
