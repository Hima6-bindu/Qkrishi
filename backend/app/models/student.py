from sqlalchemy import Column, Integer, String, Text, JSON, ForeignKey, DateTime, Float, Boolean, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.db.database import Base


class AttemptStatus(str, enum.Enum):
    """Status of a student's circuit attempt."""
    IN_PROGRESS = "in_progress"
    SUBMITTED = "submitted"
    VERIFIED_CORRECT = "verified_correct"
    VERIFIED_INCORRECT = "verified_incorrect"
    ABANDONED = "abandoned"


class StudentAttempt(Base):
    """Records of student circuit attempts and simulation results."""
    
    __tablename__ = "student_attempts"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    problem_id = Column(Integer, ForeignKey("problems.id"), nullable=False)
    
    # Circuit Data
    circuit_json = Column(JSON, nullable=False)  # Student's circuit representation
    circuit_qasm = Column(Text)  # QASM representation
    circuit_metadata = Column(JSON, default=dict)  # gate_count, depth, etc.
    
    # Simulation Configuration
    simulation_backend = Column(String(50), default="qasm_simulator")
    shots = Column(Integer, default=1024)
    seed = Column(Integer)
    execution_time_ms = Column(Float)
    
    # Results
    measurement_counts = Column(JSON)  # {"00": 512, "01": 512}
    probabilities = Column(JSON)  # {"00": 0.5, "01": 0.5}
    statevector = Column(JSON)  # For statevector simulator
    simulation_metadata = Column(JSON, default=dict)
    
    # Verification
    status = Column(Enum(AttemptStatus), default=AttemptStatus.IN_PROGRESS)
    is_correct = Column(Boolean)
    verification_score = Column(Float)  # 0.0 to 1.0
    verification_feedback = Column(Text)
    analytical_comparison = Column(JSON, default=dict)
    
    # Metadata
    hints_used = Column(JSON, default=list)  # List of hint IDs revealed
    time_spent_seconds = Column(Integer)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    submitted_at = Column(DateTime(timezone=True))
    
    # Relationships
    user = relationship("User", back_populates="attempts")
    problem = relationship("Problem", back_populates="student_attempts")


class StudentProgress(Base):
    """Tracks student progress across all problems."""
    
    __tablename__ = "student_progress"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    problem_id = Column(Integer, ForeignKey("problems.id"), nullable=False)
    
    # Status
    is_viewed = Column(Boolean, default=False)
    is_started = Column(Boolean, default=False)
    is_completed = Column(Boolean, default=False)
    
    # Statistics
    attempts_count = Column(Integer, default=0)
    hints_revealed_count = Column(Integer, default=0)
    best_verification_score = Column(Float)
    total_time_spent_seconds = Column(Integer, default=0)
    
    # Timestamps
    first_viewed_at = Column(DateTime(timezone=True))
    last_attempted_at = Column(DateTime(timezone=True))
    completed_at = Column(DateTime(timezone=True))
    
    # Relationships
    user = relationship("User", back_populates="progress")
    problem = relationship("Problem", back_populates="student_progress")


class Bookmark(Base):
    """Student bookmarks for problems."""
    
    __tablename__ = "bookmarks"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    problem_id = Column(Integer, ForeignKey("problems.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    user = relationship("User", back_populates="bookmarks")
