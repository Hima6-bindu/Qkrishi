"""
Analytical Verification Service.
Compares simulation results with analytical predictions for each problem.
"""
import math
from typing import Dict, Any, Optional
import numpy as np

from app.schemas.circuit import SimulationResponse, VerificationResponse
from app.models.problem import Problem


class AnalyticalVerificationService:
    """Service for verifying simulation results against analytical solutions."""
    
    def __init__(self):
        """Initialize verification service."""
        pass
    
    def verify_results(
        self,
        problem: Problem,
        simulation: SimulationResponse,
        physical_parameters: Optional[Dict[str, float]] = None
    ) -> VerificationResponse:
        """
        Verify simulation results against analytical solution.
        
        Args:
            problem: Problem model with analytical solution
            simulation: Simulation results
            physical_parameters: Physical parameters for the problem
            
        Returns:
            VerificationResponse with correctness and feedback
        """
        if not simulation.success:
            return VerificationResponse(
                is_correct=False,
                verification_score=0.0,
                feedback="Simulation failed to execute. Please check your circuit.",
                analytical_values={},
                simulated_values={},
                differences={},
            )
        
        # Use problem-specific verification if available
        if problem.problem_id in ["A01", "E01"] or "hopping" in problem.title.lower():  # Two-site hopping
            return self._verify_two_site_hopping(problem, simulation, physical_parameters)
        
        # Generic verification based on expected probabilities
        return self._verify_generic(problem, simulation)
    
    def _verify_two_site_hopping(
        self,
        problem: Problem,
        simulation: SimulationResponse,
        physical_parameters: Optional[Dict[str, float]]
    ) -> VerificationResponse:
        """
        Verify two-site quantum hopping problem.
        
        Analytical solution:
        P_0(t) = cos²(Jt/ℏ)
        P_1(t) = sin²(Jt/ℏ)
        
        Circuit: RX(-2Jt/ℏ) applied to |0⟩
        """
        # Get physical parameters
        params = physical_parameters or {}
        J = params.get("J", 1.0)
        t = params.get("t", 1.0)
        hbar = params.get("hbar", 1.0)
        
        # Calculate analytical probabilities
        argument = J * t / hbar
        analytical_p0 = math.cos(argument) ** 2
        analytical_p1 = math.sin(argument) ** 2
        
        analytical_values = {
            "P_0": analytical_p0,
            "P_1": analytical_p1,
            "parameters": {"J": J, "t": t, "hbar": hbar}
        }
        
        # Get simulated probabilities
        if simulation.probabilities:
            simulated_p0 = simulation.probabilities.get("0", 0.0)
            simulated_p1 = simulation.probabilities.get("1", 0.0)
        else:
            # Try to extract from counts
            counts = simulation.measurement_counts or {}
            total_shots = sum(counts.values()) if counts else 1
            simulated_p0 = counts.get("0", 0) / total_shots
            simulated_p1 = counts.get("1", 0) / total_shots
        
        simulated_values = {
            "P_0": simulated_p0,
            "P_1": simulated_p1,
        }
        
        # Calculate differences
        diff_p0 = abs(analytical_p0 - simulated_p0)
        diff_p1 = abs(analytical_p1 - simulated_p1)
        
        differences = {
            "P_0_diff": diff_p0,
            "P_1_diff": diff_p1,
            "max_diff": max(diff_p0, diff_p1),
        }
        
        # Determine tolerance based on simulation type
        if simulation.simulation_metadata.get("simulator") == "statevector":
            tolerance = 1e-6  # Tight tolerance for ideal simulation
        else:
            # Statistical tolerance for shot-based simulation
            shots = simulation.simulation_metadata.get("shots", 1024)
            # 3-sigma confidence interval: ~99.7% confidence
            tolerance = 3 * math.sqrt(0.25 / shots)  # Worst case variance
        
        # Check correctness
        is_correct = max(diff_p0, diff_p1) < tolerance
        
        # Calculate verification score (exponential decay from differences)
        max_diff = max(diff_p0, diff_p1)
        verification_score = math.exp(-10 * max_diff)  # Maps [0, inf) -> [1, 0]
        verification_score = max(0.0, min(1.0, verification_score))
        
        # Generate feedback
        if is_correct:
            feedback = (
                f"✓ Excellent! Your circuit correctly implements the two-site hopping dynamics. "
                f"The simulated probabilities match the analytical solution within tolerance.\n"
                f"P₀(t) differs by {diff_p0:.4f}, P₁(t) differs by {diff_p1:.4f}."
            )
        else:
            feedback = self._generate_two_site_feedback(
                analytical_p0, analytical_p1,
                simulated_p0, simulated_p1,
                diff_p0, diff_p1
            )
        
        # Detect common mistakes
        common_mistakes = []
        
        # Check if probabilities are swapped
        if abs(analytical_p0 - simulated_p1) < tolerance and abs(analytical_p1 - simulated_p0) < tolerance:
            common_mistakes.append("probabilities_swapped")
            feedback += "\n\n⚠ It appears P₀ and P₁ are swapped. Check your initial state or qubit ordering."
        
        # Check if angle has wrong sign
        if abs(analytical_p0 - simulated_p1) < 0.1 and abs(analytical_p1 - simulated_p0) < 0.1:
            common_mistakes.append("incorrect_rotation_sign")
            feedback += "\n\n⚠ The rotation angle may have the wrong sign. Check the sign convention."
        
        # Check if using degrees instead of radians
        argument_degrees = J * t / hbar * (180 / math.pi)
        p0_degrees = math.cos(argument_degrees) ** 2
        if abs(p0_degrees - simulated_p0) < tolerance:
            common_mistakes.append("angle_in_degrees")
            feedback += "\n\n⚠ You may be using degrees instead of radians for rotation angles."
        
        return VerificationResponse(
            is_correct=is_correct,
            verification_score=verification_score,
            feedback=feedback,
            analytical_values=analytical_values,
            simulated_values=simulated_values,
            differences=differences,
            common_mistakes_detected=common_mistakes,
        )
    
    def _generate_two_site_feedback(
        self,
        analytical_p0: float,
        analytical_p1: float,
        simulated_p0: float,
        simulated_p1: float,
        diff_p0: float,
        diff_p1: float
    ) -> str:
        """Generate detailed feedback for two-site hopping."""
        feedback = (
            f"The simulation results don't match the analytical solution closely enough.\n\n"
            f"Expected: P₀ = {analytical_p0:.4f}, P₁ = {analytical_p1:.4f}\n"
            f"Simulated: P₀ = {simulated_p0:.4f}, P₁ = {simulated_p1:.4f}\n"
            f"Differences: ΔP₀ = {diff_p0:.4f}, ΔP₁ = {diff_p1:.4f}\n\n"
            f"Common issues to check:\n"
            f"1. Is the rotation angle correct? It should be -2Jt/ℏ for RX gate.\n"
            f"2. Are you using the correct initial state |0⟩?\n"
            f"3. Are rotation angles in radians (not degrees)?\n"
            f"4. Is the sign of the rotation correct?"
        )
        return feedback
    
    def _verify_generic(
        self,
        problem: Problem,
        simulation: SimulationResponse
    ) -> VerificationResponse:
        """
        Generic verification for problems without custom verification logic.
        Compares against expected_probabilities if available.
        """
        if not problem.expected_probabilities:
            return VerificationResponse(
                is_correct=True,
                verification_score=1.0,
                feedback="Simulation completed successfully. Manual verification required.",
                analytical_values={},
                simulated_values=simulation.probabilities or {},
                differences={},
            )
        
        analytical_values = problem.expected_probabilities
        simulated_values = simulation.probabilities or {}
        
        # Calculate differences
        differences = {}
        total_diff = 0.0
        count = 0
        
        for state, expected_prob in analytical_values.items():
            simulated_prob = simulated_values.get(state, 0.0)
            diff = abs(expected_prob - simulated_prob)
            differences[f"{state}_diff"] = diff
            total_diff += diff
            count += 1
        
        avg_diff = total_diff / count if count > 0 else 0.0
        
        # Determine tolerance
        tolerance = problem.result_tolerances.get("probability", 0.05)
        
        is_correct = avg_diff < tolerance
        verification_score = max(0.0, 1.0 - avg_diff)
        
        if is_correct:
            feedback = f"✓ Results match expected probabilities within tolerance (avg difference: {avg_diff:.4f})"
        else:
            feedback = f"Results differ from expected probabilities (avg difference: {avg_diff:.4f}, tolerance: {tolerance})"
        
        return VerificationResponse(
            is_correct=is_correct,
            verification_score=verification_score,
            feedback=feedback,
            analytical_values=analytical_values,
            simulated_values=simulated_values,
            differences=differences,
        )


# Global instance
verification_service = AnalyticalVerificationService()
