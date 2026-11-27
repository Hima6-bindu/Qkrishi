from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional
from app.models.user import UserRole, SubscriptionPlan


class UserBase(BaseModel):
    email: EmailStr
    username: str
    full_name: Optional[str] = None


class UserCreate(UserBase):
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class SubscriptionInfo(BaseModel):
    plan: SubscriptionPlan
    is_active: bool
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    amount_paid: Optional[float] = None


class UserResponse(UserBase):
    id: int
    role: UserRole
    is_active: bool
    subscription: SubscriptionInfo
    created_at: datetime
    
    class Config:
        from_attributes = True


class SubscriptionUpgradeRequest(BaseModel):
    plan: SubscriptionPlan = SubscriptionPlan.PREMIUM
    payment_method: str  # In real app, this would be payment gateway token
    amount: float = 50.0


class SubscriptionUpgradeResponse(BaseModel):
    success: bool
    message: str
    subscription: SubscriptionInfo
