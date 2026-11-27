from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field
from datetime import datetime
from app.models.problem import DifficultyLevel, PublicationStatus


class HintBase(BaseModel):
    """Base schema for hints."""
    level: int = Field(..., ge=1, le=5)
    title: Optional[str] = None
    content: str
    diagram_url: Optional[str] = None


class HintCreate(HintBase):
    """Schema for creating hints."""
    pass


class HintResponse(HintBase):
    """Schema for hint responses."""
    id: int
    problem_id: int
    
    class Config:
        from_attributes = True


class ProblemBase(BaseModel):
    """Base schema for problems."""
    problem_id: str = Field(..., description="Unique problem identifier like 'A01'")
    title: str = Field(..., max_length=200)
    difficulty: DifficultyLevel = DifficultyLevel.INTERMEDIATE
    tags: List[str] = Field(default_factory=list)
    learning_objectives: Optional[str] = None
    prerequisites: List[str] = Field(default_factory=list)
    estimated_time_minutes: int = Field(default=30, ge=5, le=300)
    student_level: Optional[str] = None
    problem_statement: str
    physical_interpretation: Optional[str] = None
    system_description: Optional[str] = None
    assumptions: Optional[str] = None
    parameters: Optional[Dict[str, Any]] = Field(default_factory=dict)
    initial_conditions: Optional[str] = None
    hilbert_space_dimension: Optional[int] = Field(None, ge=2)
    basis_convention: Optional[str] = None
    hamiltonian: Optional[str] = None
    hamiltonian_matrix: Optional[List[List[Any]]] = None
    initial_state: Optional[str] = None
    initial_state_vector: Optional[List[Any]] = None
    target_observables: Optional[List[Dict[str, Any]]] = Field(default_factory=list)
    units: Optional[str] = "dimensionless"
    derivation_steps: Optional[List[Dict[str, Any]]] = Field(default_factory=list)
    intermediate_results: Optional[Dict[str, Any]] = Field(default_factory=dict)
    final_expressions: Optional[str] = None
    analytical_function: Optional[str] = None
    encoding_convention: Optional[str] = None
    circuit_strategy: Optional[str] = None
    gate_set: Optional[List[str]] = Field(default_factory=list)
    num_qubits: int = Field(..., ge=1, le=10)
    num_classical_bits: Optional[int] = Field(0, ge=0)
    parameter_mapping: Optional[Dict[str, Any]] = Field(default_factory=dict)
    measurement_strategy: Optional[str] = None
    reference_circuit: Optional[Dict[str, Any]] = None
    reference_qiskit_code: Optional[str] = None
    backend_configuration: Optional[Dict[str, Any]] = Field(default_factory=dict)
    expected_statevector: Optional[List[Any]] = None
    expected_probabilities: Optional[Dict[str, float]] = None
    expected_plots: Optional[List[Dict[str, Any]]] = Field(default_factory=list)
    result_tolerances: Optional[Dict[str, float]] = Field(default_factory=dict)
    verification_rules: Optional[List[Dict[str, Any]]] = Field(default_factory=list)
    common_mistakes: Optional[List[Dict[str, Any]]] = Field(default_factory=list)
    feedback_messages: Optional[Dict[str, str]] = Field(default_factory=dict)
    completion_criteria: Optional[Dict[str, Any]] = Field(default_factory=dict)
    full_solution: Optional[str] = None
    solution_circuit_explanation: Optional[str] = None


class ProblemCreate(ProblemBase):
    """Schema for creating problems."""
    category_code: str = Field(..., description="Category code like 'A', 'B', etc.")
    publication_status: PublicationStatus = PublicationStatus.DRAFT


class ProblemUpdate(BaseModel):
    """Schema for updating problems."""
    title: Optional[str] = None
    difficulty: Optional[DifficultyLevel] = None
    tags: Optional[List[str]] = None
    publication_status: Optional[PublicationStatus] = None
    problem_statement: Optional[str] = None
    full_solution: Optional[str] = None
    # Add other fields as needed


class ProblemListItem(BaseModel):
    """Compact schema for problem list/catalogue."""
    id: int
    problem_id: str
    title: str
    category_code: str
    difficulty: DifficultyLevel
    tags: List[str]
    num_qubits: int
    estimated_time_minutes: int
    prerequisites: List[str]
    publication_status: PublicationStatus
    
    class Config:
        from_attributes = True


class ProblemResponse(ProblemBase):
    """Full schema for problem responses."""
    id: int
    category_id: int
    version: Optional[str] = "1.0"
    publication_status: PublicationStatus
    created_at: datetime
    updated_at: Optional[datetime] = None
    hints: Optional[List[HintResponse]] = Field(default_factory=list)
    
    # Subscription-related fields
    solution_locked: Optional[bool] = Field(default=False, description="Whether solution is locked for free users")
    subscription_required: Optional[str] = Field(default=None, description="Subscription plan required to unlock")
    
    class Config:
        from_attributes = True


class CategoryBase(BaseModel):
    """Base schema for categories."""
    code: str = Field(..., max_length=10)
    name: str = Field(..., max_length=200)
    description: Optional[str] = None
    sort_order: int = 0


class CategoryCreate(CategoryBase):
    """Schema for creating categories."""
    pass


class CategoryResponse(CategoryBase):
    """Schema for category responses."""
    id: int
    problem_count: Optional[int] = 0
    
    class Config:
        from_attributes = True


class ProblemFilters(BaseModel):
    """Filters for problem catalogue."""
    search: Optional[str] = None
    category: Optional[str] = None
    difficulty: Optional[List[DifficultyLevel]] = None
    tags: Optional[List[str]] = None
    min_qubits: Optional[int] = None
    max_qubits: Optional[int] = None
    publication_status: Optional[List[PublicationStatus]] = None
    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=20, ge=1, le=100)
