"""Database connection and session management with resilient fallback."""
import os
import sys
from sqlalchemy import create_engine, text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from app.core.config import settings

# Base class for models
Base = declarative_base()

def get_engine():
    """Create and return a database engine, with SQLite fallback if PostgreSQL is unavailable."""
    db_url = settings.DATABASE_URL
    if db_url.startswith("sqlite"):
        return create_engine(
            db_url,
            connect_args={"check_same_thread": False},
        )
    
    # Try PostgreSQL first
    try:
        pg_engine = create_engine(
            db_url,
            pool_pre_ping=True,
            pool_size=10,
            max_overflow=20,
            connect_args={"connect_timeout": 3}
        )
        with pg_engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        print(f"Connected successfully to PostgreSQL: {db_url.split('@')[-1]}")
        return pg_engine
    except Exception as e:
        print(f"PostgreSQL connection to {db_url} unavailable ({e}). Falling back to local SQLite database.")
        sqlite_file = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../qkrishi.db"))
        sqlite_url = f"sqlite:///{sqlite_file}"
        return create_engine(
            sqlite_url,
            connect_args={"check_same_thread": False},
        )

engine = get_engine()

# Create session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db():
    """Dependency to get database session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Initialize database tables and seed with demonstration data if empty."""
    import app.models  # Register all models with Base
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        from app.models.problem import Problem, Category, Hint
        from app.models.user import User, SubscriptionPlan
        from app.api.auth import get_password_hash

        # Check if categories are seeded
        if db.query(Category).count() == 0:
            print("Auto-seeding categories and problems...")
            from app.scripts.seed_problems import (
                create_categories, 
                create_two_site_hopping_problem, 
                create_scaffolded_problems
            )
            cats = create_categories(db)
            create_two_site_hopping_problem(db, cats["A"])
            create_scaffolded_problems(db, cats)
            print("Categories and 100 problems seeded successfully.")

        # Ensure demo user exists with FREE plan
        demo_user = db.query(User).filter(User.email == "demo@qkrishi.com").first()
        if not demo_user:
            demo_user = User(
                email="demo@qkrishi.com",
                username="demouser",
                full_name="Quantum Explorer (Demo)",
                hashed_password=get_password_hash("password123"),
                subscription_plan=SubscriptionPlan.FREE,
                is_active=True,
                is_verified=True,
            )
            db.add(demo_user)
            db.commit()
            print("Created default demo user: demo@qkrishi.com (Free plan, password: password123)")
        
        # Ensure student user exists with FREE plan
        student_user = db.query(User).filter(User.email == "student@qkrishi.com").first()
        if not student_user:
            student_user = User(
                email="student@qkrishi.com",
                username="student",
                full_name="Quantum Student",
                hashed_password=get_password_hash("password123"),
                subscription_plan=SubscriptionPlan.FREE,
                is_active=True,
                is_verified=True,
            )
            db.add(student_user)
            db.commit()
            print("Created default student user: student@qkrishi.com (Free plan, password: password123)")

    except Exception as e:
        print(f"Notice during init_db: {e}")
        db.rollback()
    finally:
        db.close()
