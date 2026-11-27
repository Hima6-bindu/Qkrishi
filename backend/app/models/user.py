from sqlalchemy import Column, Integer, String, Boolean, DateTime, Enum, Numeric
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.db.database import Base


class UserRole(str, enum.Enum):
    """User roles."""
    STUDENT = "student"
    INSTRUCTOR = "instructor"
    ADMIN = "admin"
    CONTENT_AUTHOR = "content_author"


class SubscriptionPlan(str, enum.Enum):
    """Subscription plans."""
    FREE = "free"
    PREMIUM = "premium"


class User(Base):
    """User accounts for students, instructors, and admins."""
    
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    username = Column(String(100), unique=True, index=True, nullable=False)
    full_name = Column(String(200))
    hashed_password = Column(String(255), nullable=False)
    
    # Role and status
    role = Column(Enum(UserRole), default=UserRole.STUDENT)
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    
    # Subscription
    subscription_plan = Column(Enum(SubscriptionPlan), default=SubscriptionPlan.FREE)
    subscription_start = Column(DateTime(timezone=True))
    subscription_end = Column(DateTime(timezone=True))
    subscription_amount = Column(Numeric(10, 2))  # Amount paid
    
    # Metadata
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    last_login = Column(DateTime(timezone=True))
    
    # Relationships
    attempts = relationship("StudentAttempt", back_populates="user")
    progress = relationship("StudentProgress", back_populates="user")
    bookmarks = relationship("Bookmark", back_populates="user")
    
    @property
    def has_active_subscription(self) -> bool:
        """Check if user has an active premium subscription."""
        if self.subscription_plan != SubscriptionPlan.PREMIUM:
            return False
        if not self.subscription_end:
            return False
        from datetime import datetime, timezone
        return datetime.now(timezone.utc) < self.subscription_end
