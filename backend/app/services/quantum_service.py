"""
Quantum Circuit Execution Service using Qiskit Aer.
This service translates student circuits into executable Qiskit code and runs real simulations.
"""
import time
from typing import Dict, Any, Optional, List
import numpy as np
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit_aer import Aer, AerSimulator
from qiskit.quantum_info import Statevector

from app.schemas.circuit import CircuitRepresentation, Gate, SimulationResponse
from app.core.config import settings


class QuantumSimulationService:
    """Service for executing quantum circuits using Qiskit Aer."""
    
    # Supported gate mappings
    GATE_MAP = {
        "I": "id",
        "X": "x",
        "Y": "y",
        "Z": "z",
        "H": "h",
        "S": "s",
        "T": "t",
        "RX": "rx",
        "RY": "ry",
        "RZ": "rz",
        "CX": "cx",
        "CNOT": "cx",
        "CZ": "cz",
        "SWAP": "swap",
    }
    
    def __init__(self):
        """Initialize the quantum simulation service."""
        pass
    
    def build_qiskit_circuit(self, circuit_rep: CircuitRepresentation) -> QuantumCircuit:
        """
        Convert CircuitRepresentation to actual Qiskit QuantumCircuit.
        
        Args:
            circuit_rep: Student's circuit representation
            
        Returns:
            Executable Qiskit QuantumCircuit
        """
        # Create quantum and classical registers
        qr = QuantumRegister(circuit_rep.num_qubits, 'q')
        
        if circuit_rep.num_classical_bits > 0:
            cr = ClassicalRegister(circuit_rep.num_classical_bits, 'c')
            qc = QuantumCircuit(qr, cr)
        else:
            qc = QuantumCircuit(qr)
        
        # Add gates in order
        for gate in circuit_rep.gates:
            self._add_gate_to_circuit(qc, gate)
        
        # Add measurements if specified
        if circuit_rep.measurements:
            for qubit_idx, classical_idx in circuit_rep.measurements.items():
                qc.measure(qubit_idx, classical_idx)
        
        return qc
    
    def _add_gate_to_circuit(self, qc: QuantumCircuit, gate: Gate):
        """Add a single gate to the quantum circuit."""
        gate_type = gate.type.upper()
        
        if gate_type not in self.GATE_MAP:
            raise ValueError(f"Unsupported gate type: {gate_type}")
        
        qiskit_gate = self.GATE_MAP[gate_type]
        
        # Single-qubit gates
        if gate_type in ["I", "X", "Y", "Z", "H", "S", "T"]:
            if len(gate.target_qubits) != 1:
                raise ValueError(f"Gate {gate_type} requires exactly 1 target qubit")
            getattr(qc, qiskit_gate)(gate.target_qubits[0])
        
        # Rotation gates
        elif gate_type in ["RX", "RY", "RZ"]:
            if len(gate.target_qubits) != 1:
                raise ValueError(f"Gate {gate_type} requires exactly 1 target qubit")
            if "theta" not in gate.parameters and "angle" not in gate.parameters:
                raise ValueError(f"Gate {gate_type} requires 'theta' or 'angle' parameter")
            angle = gate.parameters.get("theta", gate.parameters.get("angle", 0))
            getattr(qc, qiskit_gate)(angle, gate.target_qubits[0])
        
        # Two-qubit gates
        elif gate_type in ["CX", "CNOT", "CZ"]:
            if len(gate.control_qubits) != 1 or len(gate.target_qubits) != 1:
                raise ValueError(f"Gate {gate_type} requires 1 control and 1 target qubit")
            getattr(qc, qiskit_gate)(gate.control_qubits[0], gate.target_qubits[0])
        
        elif gate_type == "SWAP":
            if len(gate.target_qubits) != 2:
                raise ValueError(f"Gate {gate_type} requires exactly 2 target qubits")
            qc.swap(gate.target_qubits[0], gate.target_qubits[1])
    
    def execute_circuit(
        self,
        circuit_rep: CircuitRepresentation,
        shots: int = 1024,
        seed: Optional[int] = None,
        use_statevector: bool = False
    ) -> SimulationResponse:
        """
        Execute the quantum circuit using Qiskit Aer.
        
        Args:
            circuit_rep: Student's circuit representation
            shots: Number of measurement shots
            seed: Random seed for reproducibility
            use_statevector: Use statevector simulator instead of shot-based
            
        Returns:
            SimulationResponse with results
        """
        start_time = time.time()
        
        try:
            # Build Qiskit circuit
            qc = self.build_qiskit_circuit(circuit_rep)
            
            # Get circuit metadata
            circuit_metadata = {
                "num_qubits": qc.num_qubits,
                "num_clbits": qc.num_clbits,
                "depth": qc.depth(),
                "gate_count": sum(qc.count_ops().values()),
                "gate_types": list(qc.count_ops().keys()),
            }
            
            # Execute based on simulator type
            if use_statevector:
                result = self._execute_statevector(qc, seed)
            else:
                result = self._execute_shots(qc, shots, seed)
            
            execution_time = (time.time() - start_time) * 1000  # Convert to ms
            
            # Get QASM representation
            try:
                from qiskit.qasm2 import dumps as qasm2_dumps
                qasm = qasm2_dumps(qc)
            except Exception:
                try:
                    qasm = qc.qasm()
                except Exception:
                    qasm = str(qc)
            
            return SimulationResponse(
                success=True,
                measurement_counts=result.get("counts"),
                probabilities=result.get("probabilities"),
                statevector=result.get("statevector"),
                execution_time_ms=execution_time,
                circuit_metadata=circuit_metadata,
                simulation_metadata=result.get("metadata", {}),
                qasm=qasm,
            )
            
        except Exception as e:
            execution_time = (time.time() - start_time) * 1000
            return SimulationResponse(
                success=False,
                execution_time_ms=execution_time,
                circuit_metadata={},
                simulation_metadata={},
                error=str(e),
            )
    
    def _execute_statevector(self, qc: QuantumCircuit, seed: Optional[int]) -> Dict[str, Any]:
        """Execute circuit using statevector simulator."""
        # Remove measurements for statevector simulation
        qc_no_measure = qc.remove_final_measurements(inplace=False)[0]
        
        # Get statevector
        statevector = Statevector(qc_no_measure)
        
        # Convert to list for JSON serialization
        sv_array = statevector.data
        statevector_list = [
            {"real": float(np.real(amp)), "imag": float(np.imag(amp))}
            for amp in sv_array
        ]
        
        # Calculate ideal probabilities
        probabilities_array = statevector.probabilities()
        num_qubits = qc_no_measure.num_qubits
        probabilities = {
            format(i, f'0{num_qubits}b'): float(prob)
            for i, prob in enumerate(probabilities_array)
            if prob > 1e-10  # Filter near-zero probabilities
        }
        
        return {
            "statevector": statevector_list,
            "probabilities": probabilities,
            "metadata": {
                "simulator": "statevector",
                "seed": seed,
            }
        }
    
    def _execute_shots(self, qc: QuantumCircuit, shots: int, seed: Optional[int]) -> Dict[str, Any]:
        """Execute circuit using shot-based simulator."""
        # Ensure circuit has measurements
        if qc.num_clbits == 0:
            # Add measurements to all qubits
            qc.measure_all()
        
        # Set up simulator
        simulator = AerSimulator()
        
        # Transpile and run
        if seed is not None:
            job = simulator.run(qc, shots=shots, seed_simulator=seed)
        else:
            job = simulator.run(qc, shots=shots)
        
        result = job.result()
        counts = result.get_counts(qc)
        
        # Calculate probabilities from counts
        probabilities = {
            bitstring: count / shots
            for bitstring, count in counts.items()
        }
        
        return {
            "counts": counts,
            "probabilities": probabilities,
            "metadata": {
                "simulator": "qasm_simulator",
                "shots": shots,
                "seed": seed,
                "qiskit_version": "1.0.0",
            }
        }
    
    def validate_circuit(self, circuit_rep: CircuitRepresentation) -> Dict[str, Any]:
        """
        Validate circuit structure without executing it.
        
        Returns:
            Dictionary with validation results
        """
        errors = []
        warnings = []
        
        # Check qubit count
        if circuit_rep.num_qubits < 1:
            errors.append("Circuit must have at least 1 qubit")
        if circuit_rep.num_qubits > settings.MAX_QUBITS:
            errors.append(f"Circuit exceeds maximum qubits ({settings.MAX_QUBITS})")
        
        # Check gates
        if not circuit_rep.gates:
            warnings.append("Circuit has no gates")
        
        for i, gate in enumerate(circuit_rep.gates):
            # Check gate type
            if gate.type.upper() not in self.GATE_MAP:
                errors.append(f"Gate {i}: Unsupported gate type '{gate.type}'")
                continue
            
            # Check qubit indices
            all_qubits = gate.target_qubits + (gate.control_qubits or [])
            for qubit in all_qubits:
                if qubit < 0 or qubit >= circuit_rep.num_qubits:
                    errors.append(f"Gate {i}: Qubit index {qubit} out of range")
            
            # Check rotation parameters
            if gate.type.upper() in ["RX", "RY", "RZ"]:
                if not gate.parameters or ("theta" not in gate.parameters and "angle" not in gate.parameters):
                    errors.append(f"Gate {i}: Rotation gate missing angle parameter")
        
        # Check measurements
        if circuit_rep.measurements:
            for qubit_idx, classical_idx in circuit_rep.measurements.items():
                if qubit_idx < 0 or qubit_idx >= circuit_rep.num_qubits:
                    errors.append(f"Measurement: Qubit index {qubit_idx} out of range")
                if classical_idx < 0 or classical_idx >= circuit_rep.num_classical_bits:
                    errors.append(f"Measurement: Classical bit index {classical_idx} out of range")
        
        is_valid = len(errors) == 0
        
        try:
            if is_valid:
                qc = self.build_qiskit_circuit(circuit_rep)
                metadata = {
                    "gate_count": sum(qc.count_ops().values()),
                    "depth": qc.depth(),
                    "num_qubits": qc.num_qubits,
                }
            else:
                metadata = {}
        except Exception as e:
            is_valid = False
            errors.append(f"Circuit construction failed: {str(e)}")
            metadata = {}
        
        return {
            "is_valid": is_valid,
            "errors": errors,
            "warnings": warnings,
            "metadata": metadata,
        }


# Global instance
quantum_service = QuantumSimulationService()
