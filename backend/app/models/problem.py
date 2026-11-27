from sqlalchemy import Column, Integer, String, Text, Float, JSON, ForeignKey, Enum, DateTime, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.db.database import Base


class DifficultyLevel(str, enum.Enum):
    """Problem difficulty levels."""
    BEGINNER = "beginner"
    INTERMEDIATE = "intermediate"
    ADVANCED = "advanced"
    EXPERT = "expert"


class PublicationStatus(str, enum.Enum):
    """Problem publication status."""
    DRAFT = "draft"
    REVIEW = "review"
    APPROVED = "approved"
    PUBLISHED = "published"


class Problem(Base):
    """Main problem table - stores all 100 quantum mechanics problems."""
    
    __tablename__ = "problems"
    
    # Identity
    id = Column(Integer, primary_key=True, index=True)
    problem_id = Column(String(50), unique=True, index=True, nullable=False)  # e.g., "A01", "B03"
    title = Column(String(200), nullable=False)
    version = Column(String(20), default="1.0.0")
    
    # Classification
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=False)
    difficulty = Column(Enum(DifficultyLevel), default=DifficultyLevel.INTERMEDIATE)
    tags = Column(JSON, default=list)  # ["spin", "time-evolution", "single-qubit"]
    
    # Learning Design
    learning_objectives = Column(Text)
    prerequisites = Column(JSON, default=list)  # List of problem_ids
    estimated_time_minutes = Column(Integer, default=30)
    student_level = Column(String(100))  # "Undergraduate Year 2-3"
    
    # Physical Setup
    problem_statement = Column(Text, nullable=False)
    physical_interpretation = Column(Text)
    system_description = Column(Text)
    assumptions = Column(Text)
    parameters = Column(JSON, default=dict)  # {"J": {"value": 1.0, "unit": "eV", "description": "Hopping strength"}}
    initial_conditions = Column(Text)
    
    # Mathematical Model
    hilbert_space_dimension = Column(Integer, nullable=False)
    basis_convention = Column(Text)  # Description of basis states
    hamiltonian = Column(Text)  # LaTeX representation
    hamiltonian_matrix = Column(JSON)  # Actual matrix representation
    initial_state = Column(Text)  # LaTeX representation
    initial_state_vector = Column(JSON)  # Actual vector
    target_observables = Column(JSON, default=list)
    units = Column(String(100))
    
    # Analytical Pathway
    derivation_steps = Column(JSON, default=list)  # Ordered list of derivation steps
    intermediate_results = Column(JSON, default=dict)
    final_expressions = Column(Text)  # LaTeX of final analytical result
    analytical_function = Column(Text)  # Python expression for verification
    
    # Circuit Guidance
    encoding_convention = Column(Text)
    circuit_strategy = Column(Text)
    gate_set = Column(JSON, default=list)  # ["H", "RX", "CX"]
    num_qubits = Column(Integer, nullable=False)
    num_classical_bits = Column(Integer, default=0)
    parameter_mapping = Column(JSON, default=dict)
    measurement_strategy = Column(Text)
    
    # Reference Implementation
    reference_circuit = Column(JSON)  # Qiskit circuit as JSON
    reference_qiskit_code = Column(Text)  # Python code string
    backend_configuration = Column(JSON, default=dict)
    qiskit_version = Column(String(50))
    
    # Expected Results
    expected_statevector = Column(JSON)
    expected_probabilities = Column(JSON)  # For shot-based simulation
    expected_plots = Column(JSON, default=list)
    result_tolerances = Column(JSON, default=dict)  # {"probability": 0.05, "amplitude": 0.01}
    
    # Assessment
    verification_rules = Column(JSON, default=list)
    common_mistakes = Column(JSON, default=list)
    feedback_messages = Column(JSON, default=dict)
    completion_criteria = Column(JSON, default=dict)
    
    # Solution
    full_solution = Column(Text)  # Complete worked solution with explanation
    solution_circuit_explanation = Column(Text)
    
    # Metadata
    publication_status = Column(Enum(PublicationStatus), default=PublicationStatus.DRAFT)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    author_notes = Column(Text)
    
    # Relationships
    category = relationship("Category", back_populates="problems")
    hints = relationship("Hint", back_populates="problem", cascade="all, delete-orphan", order_by="Hint.level")
    student_attempts = relationship("StudentAttempt", back_populates="problem")
    student_progress = relationship("StudentProgress", back_populates="problem")


class Category(Base):
    """Problem categories/families (A-J from the SRS)."""
    
    __tablename__ = "categories"
    
    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(10), unique=True, nullable=False)  # "A", "B", "C", etc.
    name = Column(String(200), nullable=False)
    description = Column(Text)
    sort_order = Column(Integer, default=0)
    
    # Relationships
    problems = relationship("Problem", back_populates="category")


class Hint(Base):
    """Progressive hints for each problem."""
    
    __tablename__ = "hints"
    
    id = Column(Integer, primary_key=True, index=True)
    problem_id = Column(Integer, ForeignKey("problems.id"), nullable=False)
    level = Column(Integer, nullable=False)  # 1, 2, 3, 4, 5
    title = Column(String(200))  # "Conceptual Prompt", "Model Identification"
    content = Column(Text, nullable=False)
    diagram_url = Column(String(500))
    reveal_condition = Column(String(100))  # "manual", "after_attempt", etc.
    
    # Relationships
    problem = relationship("Problem", back_populates="hints")
