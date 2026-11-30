from typing import List
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application configuration settings."""
    
    # Application
    APP_NAME: str = "Quantum Mechanics-to-Circuit Learning Platform"
    APP_VERSION: str = "1.0.0"
    ENVIRONMENT: str = "development"
    API_V1_PREFIX: str = "/api"
    
    # Database
    DATABASE_URL: str = "postgresql://qkrishi:qkrishi_dev_password@localhost:5432/qkrishi_db"
    
    # Security
    SECRET_KEY: str = "your-secret-key-change-in-production"
    
    # CORS
    CORS_ORIGINS: str = "http://localhost:5173"
    
    def get_cors_origins_list(self) -> list:
        """Parse CORS origins into a list."""
        if isinstance(self.CORS_ORIGINS, str):
            return [origin.strip() for origin in self.CORS_ORIGINS.split(",")]
        return self.CORS_ORIGINS
    
    # Quantum Simulation
    DEFAULT_SHOTS: int = 1024
    MAX_SHOTS: int = 100000
    DEFAULT_SEED: int = 42
    MAX_QUBITS: int = 10
    
    # Pagination
    DEFAULT_PAGE_SIZE: int = 20
    MAX_PAGE_SIZE: int = 100

    # Merchant & Billing Account Configuration
    SUBSCRIPTION_PRICE_USD: float = 50.00
    MERCHANT_BUSINESS_NAME: str = "Qkrishi Quantum Technologies Ltd"
    MERCHANT_ACCOUNT_HOLDER: str = "Qkrishi Technologies Private Limited"
    MERCHANT_UPI_ID: str = "qkrishi.payments@icici"
    MERCHANT_BANK_NAME: str = "HDFC Bank Ltd"
    MERCHANT_ACCOUNT_NUMBER: str = "50200087654321"
    MERCHANT_IFSC_CODE: str = "HDFC0001234"
    MERCHANT_SWIFT_CODE: str = "HDFCINBB123"
    STRIPE_PUBLISHABLE_KEY: str = ""
    STRIPE_SECRET_KEY: str = ""
    
    class Config:
        env_file = ".env"
        case_sensitive = True
        extra = "allow"


settings = Settings()
