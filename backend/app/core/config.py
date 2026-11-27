from typing import List
from pydantic_settings import BaseSettings
from pydantic import validator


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
    
    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
