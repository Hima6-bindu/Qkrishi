from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field


class Gate(BaseModel):
    """Represents a single gate in a circuit."""
    type: str = Field(..., description="Gate type: H, X, Y, Z, RX, RY, RZ, CX, CZ, SWAP, etc.")
    target_qubits: List[int] = Field(..., description="Target qubit indices")
    control_qubits: Optional[List[int]] = Field(default_factory=list, description="Control qubit indices for controlled gates")
    parameters: Optional[Dict[str, float]] = Field(default_factory=dict, description="Gate parameters like rotation angles")
    label: Optional[str] = None


class CircuitRepresentation(BaseModel):
    """Standard circuit representation for frontend-backend communication."""
    num_qubits: int = Field(..., ge=1, le=10)
    num_classical_bits: int = Field(default=0, ge=0)
    gates: List[Gate] = Field(..., description="Ordered list of gates")
    measurements: Optional[Dict[int, int]] = Field(default_factory=dict, description="Qubit -> classical bit mapping")
    metadata: Optional[Dict[str, Any]] = Field(default_factory=dict)


class CircuitValidationRequest(BaseModel):
    """Request for circuit validation."""
    circuit: CircuitRepresentation
    problem_id: Optional[str] = None


class CircuitValidationResponse(BaseModel):
    """Response from circuit validation."""
    is_valid: bool
    errors: List[str] = Field(default_factory=list)
    warnings: List[str] = Field(default_factory=list)
    metadata: Dict[str, Any] = Field(default_factory=dict, description="gate_count, depth, etc.")


class SimulationRequest(BaseModel):
    """Request for quantum circuit simulation."""
    circuit: CircuitRepresentation
    problem_id: Optional[str] = None
    backend: str = Field(default="qasm_simulator", description="Qiskit Aer backend")
    shots: int = Field(default=1024, ge=1, le=100000)
    seed: Optional[int] = None
    use_statevector: bool = Field(default=False, description="Use statevector simulator instead")


class SimulationResponse(BaseModel):
    """Response from quantum simulation."""
    success: bool
    measurement_counts: Optional[Dict[str, int]] = None
    probabilities: Optional[Dict[str, float]] = None
    statevector: Optional[List[Any]] = None
    execution_time_ms: float
    circuit_metadata: Dict[str, Any] = Field(default_factory=dict)
    simulation_metadata: Dict[str, Any] = Field(default_factory=dict)
    qasm: Optional[str] = None
    error: Optional[str] = None


class VerificationRequest(BaseModel):
    """Request for analytical verification."""
    problem_id: str
    simulation_results: SimulationResponse
    circuit: CircuitRepresentation
    physical_parameters: Optional[Dict[str, float]] = Field(default_factory=dict)


class VerificationResponse(BaseModel):
    """Response from analytical verification."""
    is_correct: bool
    verification_score: float = Field(..., ge=0.0, le=1.0, description="Correctness score 0-1")
    feedback: str
    analytical_values: Dict[str, Any]
    simulated_values: Dict[str, Any]
    differences: Dict[str, Any]
    common_mistakes_detected: List[str] = Field(default_factory=list)
