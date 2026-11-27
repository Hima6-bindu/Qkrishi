"""Authentication and user management endpoints."""
from datetime import datetime, timezone, timedelta
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr

from app.db import get_db
from app.models.user import User, SubscriptionPlan
from passlib.context import CryptContext

router = APIRouter()

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


# Schemas
class UserSignUp(BaseModel):
    email: EmailStr
    username: str
    full_name: str
    password: str


class UserSignIn(BaseModel):
    email: EmailStr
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
    # Card details (in real app, use Stripe/Razorpay tokens)
    card_number: Optional[str] = None
    card_expiry: Optional[str] = None
    card_cvv: Optional[str] = None
    # UPI
    upi_id: Optional[str] = None
    # Net Banking
    bank_name: Optional[str] = None


def get_password_hash(password: str) -> str:
    """Hash a password."""
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash."""
    return pwd_context.verify(plain_password, hashed_password)


@router.post("/signup", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def sign_up(user_data: UserSignUp, db: Session = Depends(get_db)):
    """
    Register a new user account.
    Default: FREE plan with no solutions access.
    """
    # Check if email already exists
    existing_email = db.query(User).filter(User.email == user_data.email).first()
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Check if username already exists
    existing_username = db.query(User).filter(User.username == user_data.username).first()
    if existing_username:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already taken"
        )
    
    # Create new user with FREE plan
    hashed_password = get_password_hash(user_data.password)
    new_user = User(
        email=user_data.email,
        username=user_data.username,
        full_name=user_data.full_name,
        hashed_password=hashed_password,
        subscription_plan=SubscriptionPlan.FREE,  # Default FREE
        is_active=True,
        is_verified=True,  # Auto-verify for demo
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return new_user


@router.post("/signin", response_model=UserResponse)
async def sign_in(credentials: UserSignIn, db: Session = Depends(get_db)):
    """
    Sign in and return user info with subscription status.
    """
    # Find user by email
    user = db.query(User).filter(User.email == credentials.email).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    # Verify password
    if not verify_password(credentials.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    # Update last login
    user.last_login = datetime.now(timezone.utc)
    db.commit()
    
    return user


@router.post("/upgrade-to-premium")
async def upgrade_to_premium(
    payment: PaymentRequest,
    user_email: str,
    db: Session = Depends(get_db)
):
    """
    Upgrade user to premium subscription after payment.
    In production, integrate with Stripe/Razorpay for real payment processing.
    """
    # Find user
    user = db.query(User).filter(User.email == user_email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # In production, verify payment with payment gateway here
    # For demo, we'll just upgrade directly
    
    # Simulate payment validation
    if payment.payment_method not in ['card', 'upi', 'netbanking']:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid payment method"
        )
    
    # Upgrade to premium (1 month subscription)
    user.subscription_plan = SubscriptionPlan.PREMIUM
    user.subscription_start = datetime.now(timezone.utc)
    user.subscription_end = datetime.now(timezone.utc) + timedelta(days=30)
    user.subscription_amount = 50.00
    
    db.commit()
    db.refresh(user)
    
    return {
        "success": True,
        "message": "Successfully upgraded to Premium!",
        "subscription_plan": user.subscription_plan,
        "subscription_end": user.subscription_end,
    }


@router.get("/me", response_model=UserResponse)
async def get_current_user(user_email: str, db: Session = Depends(get_db)):
    """Get current user info."""
    user = db.query(User).filter(User.email == user_email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user
