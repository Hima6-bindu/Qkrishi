"""API endpoints for circuit validation, simulation, and verification."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import Problem
from app.schemas.circuit import (
    CircuitValidationRequest,
    CircuitValidationResponse,
    SimulationRequest,
    SimulationResponse,
    VerificationRequest,
    VerificationResponse,
)
from app.services import quantum_service, verification_service

router = APIRouter()


@router.post("/validate", response_model=CircuitValidationResponse)
async def validate_circuit(request: CircuitValidationRequest):
    """
    Validate circuit structure without executing it.
    Checks gate types, qubit indices, parameters, etc.
    """
    validation_result = quantum_service.validate_circuit(request.circuit)
    
    return CircuitValidationResponse(**validation_result)


@router.post("/simulate", response_model=SimulationResponse)
async def simulate_circuit(request: SimulationRequest):
    """
    Execute quantum circuit using Qiskit Aer.
    This runs the ACTUAL student circuit, not a reference solution.
    """
    # Validate circuit first
    validation = quantum_service.validate_circuit(request.circuit)
    if not validation["is_valid"]:
        raise HTTPException(
            status_code=400,
            detail={
                "message": "Invalid circuit",
                "errors": validation["errors"],
            }
        )
    
    # Execute simulation
    result = quantum_service.execute_circuit(
        circuit_rep=request.circuit,
        shots=request.shots,
        seed=request.seed,
        use_statevector=request.use_statevector,
    )
    
    return result


@router.post("/verify", response_model=VerificationResponse)
async def verify_circuit(request: VerificationRequest, db: Session = Depends(get_db)):
    """
    Verify simulation results against analytical solution.
    Compares student's simulation output with expected theoretical results.
    """
    # Get problem
    problem = db.query(Problem).filter(Problem.problem_id == request.problem_id).first()
    
    if not problem:
        raise HTTPException(status_code=404, detail=f"Problem {request.problem_id} not found")
    
    # Verify results
    verification_result = verification_service.verify_results(
        problem=problem,
        simulation=request.simulation_results,
        physical_parameters=request.physical_parameters,
    )
    
    return verification_result
