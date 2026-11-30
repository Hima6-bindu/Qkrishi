"""
Seed database with 100 quantum mechanics problems.
Complete implementation for E01 (Two-Site Hopping), scaffolded entries for remaining 99.
"""
import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')))

from app.db.database import SessionLocal, engine, Base
from app.models import Category, Problem, Hint, DifficultyLevel, PublicationStatus
import math


def create_categories(db):
    """Create the 10 problem categories (A-J)."""
    categories_data = [
        {"code": "A", "name": "Qubit States, Gates & Measurement", 
         "description": "State preparation, basis changes, Bloch-sphere rotations, measurement bases", "sort_order": 1},
        {"code": "B", "name": "Superposition, Interference & Entanglement",
         "description": "Single/multi-qubit interference, Bell states, correlations", "sort_order": 2},
        {"code": "C", "name": "Spin-1/2 and Magnetic-Field Dynamics",
         "description": "Pauli Hamiltonians, precession, rotations, spin measurements", "sort_order": 3},
        {"code": "D", "name": "Two-Level Systems & Time Evolution",
         "description": "Rabi oscillations, detuning, driven systems", "sort_order": 4},
        {"code": "E", "name": "Lattice Models & Quantum Hopping",
         "description": "Two-site and multi-site hopping, chains, wavepacket evolution", "sort_order": 5},
        {"code": "F", "name": "Quantum Harmonic Oscillator",
         "description": "Number states, coherent states, displacement dynamics", "sort_order": 6},
        {"code": "G", "name": "Tunnelling & Potential Models",
         "description": "Barrier tunnelling, double wells, tight-binding models", "sort_order": 7},
        {"code": "H", "name": "Multi-Qubit & Multi-Particle Systems",
         "description": "Spin interactions, Heisenberg/Ising models, spin chains", "sort_order": 8},
        {"code": "I", "name": "Quantum Walks & Transport",
         "description": "Discrete/continuous-time walks on graphs, probability spreading", "sort_order": 9},
        {"code": "J", "name": "Approximation & Advanced Topics",
         "description": "Trotter evolution, variational methods, parameter estimation", "sort_order": 10},
    ]
    
    categories = []
    for cat_data in categories_data:
        category = Category(**cat_data)
        db.add(category)
        categories.append(category)
    
    db.commit()
    print(f"✓ Created {len(categories)} categories")
    return {cat.code: cat for cat in categories}


def create_two_site_hopping_problem(db, category_a):
    """
    Create the COMPLETE two-site hopping problem (E01).
    This is the first demonstration problem with full content.
    """
    problem = Problem(
        problem_id="A01",
        title="Two-Site Quantum Hopping",
        version="1.0.0",
        category_id=category_a.id,
        difficulty=DifficultyLevel.BEGINNER,
        tags=["qubit-states", "gates", "hopping", "time-evolution", "single-qubit", "analytical"],
        
        # Learning Design
        learning_objectives="Understand how a particle hopping between two sites can be modeled as a two-level quantum system, derive the time-evolution probabilities analytically, and implement the equivalent quantum circuit using rotation gates.",
        prerequisites=[],
        estimated_time_minutes=30,
        student_level="Undergraduate Year 2-3",
        
        # Physical Setup
        problem_statement="""
A quantum particle can hop between two sites labeled |0⟩ and |1⟩. The particle starts in site |0⟩ at time t=0. 
The hopping strength is J, and the system evolves under the Hamiltonian H = -J(|0⟩⟨1| + |1⟩⟨0|).

**Your task:**
1. Express the Hamiltonian as a Pauli matrix
2. Derive the time-evolution operator U(t)
3. Calculate the probabilities P₀(t) and P₁(t) of finding the particle in each site
4. Construct a quantum circuit that implements this evolution
5. Simulate your circuit and verify it matches the analytical solution
        """.strip(),
        
        physical_interpretation="""
This models a particle that can tunnel or hop between two adjacent sites. Examples include:
- An electron hopping between two quantum dots
- A particle in a double-well potential (tight-binding limit)
- Energy transfer between two coupled quantum systems

The hopping strength J determines how fast the particle oscillates between sites.
        """.strip(),
        
        system_description="Two-site system with equal on-site energies (set to zero) and symmetric hopping",
        assumptions="- Equal on-site energies\n- Time-independent Hamiltonian\n- Closed system (no decoherence)\n- ℏ = 1 (natural units)",
        
        parameters={
            "J": {"value": 1.0, "unit": "energy units", "description": "Hopping strength"},
            "t": {"value": 1.0, "unit": "time units", "description": "Evolution time", "variable": True},
            "hbar": {"value": 1.0, "unit": "action units", "description": "Reduced Planck constant (set to 1)"},
        },
        
        initial_conditions="Particle localized in site |0⟩: |ψ(0)⟩ = |0⟩",
        
        # Mathematical Model
        hilbert_space_dimension=2,
        basis_convention="|0⟩ = particle in site 0 (left), |1⟩ = particle in site 1 (right)",
        hamiltonian=r"H = -J(|0\rangle\langle 1| + |1\rangle\langle 0|) = -J X",
        hamiltonian_matrix=[[0, -1], [-1, 0]],  # -J * X matrix (with J=1)
        initial_state=r"|\psi(0)\rangle = |0\rangle",
        initial_state_vector=[1, 0],
        target_observables=[
            {"name": "P_0", "description": "Probability in site 0", "latex": r"P_0(t) = |\langle 0|\psi(t)\rangle|^2"},
            {"name": "P_1", "description": "Probability in site 1", "latex": r"P_1(t) = |\langle 1|\psi(t)\rangle|^2"},
        ],
        units="Natural units (ℏ = 1, J = 1)",
        
        # Analytical Pathway
        derivation_steps=[
            {"step": 1, "description": "Recognize H = -JX", "latex": r"H = -J X = -J\begin{pmatrix}0 & 1\\1 & 0\end{pmatrix}"},
            {"step": 2, "description": "Time evolution operator", "latex": r"U(t) = e^{-iHt/\hbar} = e^{iJXt/\hbar}"},
            {"step": 3, "description": "Use X² = I", "latex": r"e^{i\theta X} = \cos\theta I + i\sin\theta X"},
            {"step": 4, "description": "Apply to initial state", "latex": r"|\psi(t)\rangle = U(t)|0\rangle"},
            {"step": 5, "description": "Calculate probabilities", "latex": r"P_0(t) = \cos^2(Jt/\hbar), \quad P_1(t) = \sin^2(Jt/\hbar)"},
        ],
        
        intermediate_results={
            "evolution_operator": r"U(t) = \cos(Jt/\hbar)I + i\sin(Jt/\hbar)X",
            "state_at_time_t": r"|\psi(t)\rangle = \cos(Jt/\hbar)|0\rangle + i\sin(Jt/\hbar)|1\rangle",
        },
        
        final_expressions=r"P_0(t) = \cos^2(Jt/\hbar), \quad P_1(t) = \sin^2(Jt/\hbar)",
        
        analytical_function="lambda t, J=1.0, hbar=1.0: {'P_0': math.cos(J*t/hbar)**2, 'P_1': math.sin(J*t/hbar)**2}",
        
        # Circuit Guidance
        encoding_convention="|0⟩ → qubit state |0⟩, |1⟩ → qubit state |1⟩",
        circuit_strategy="""
The evolution e^(iJXt/ℏ) can be implemented as a single rotation around the X-axis:
- RX(θ) = e^(-iθX/2) in Qiskit convention
- To match e^(iJXt/ℏ), use RX(-2Jt/ℏ)
- Apply to initial state |0⟩
- Measure in computational basis
        """.strip(),
        
        gate_set=["RX", "measure"],
        num_qubits=1,
        num_classical_bits=1,
        
        parameter_mapping={
            "theta": {"expression": "-2*J*t/hbar", "description": "RX rotation angle"}
        },
        
        measurement_strategy="Measure qubit in computational basis. Run multiple shots to estimate P₀ and P₁.",
        
        # Reference Implementation
        reference_circuit={
            "gates": [
                {"type": "RX", "target_qubits": [0], "parameters": {"theta": -2.0}}  # For J=1, t=1, hbar=1
            ],
            "measurements": {0: 0}
        },
        
        reference_qiskit_code="""
from qiskit import QuantumCircuit
import math

# Parameters
J = 1.0  # Hopping strength
t = 1.0  # Time
hbar = 1.0  # Reduced Planck constant

# Create circuit
qc = QuantumCircuit(1, 1)

# Apply RX rotation
theta = -2 * J * t / hbar
qc.rx(theta, 0)

# Measure
qc.measure(0, 0)
        """.strip(),
        
        backend_configuration={"backend": "qasm_simulator", "shots": 1024},
        qiskit_version="1.0.0",
        
        # Expected Results
        expected_probabilities={"0": math.cos(1.0)**2, "1": math.sin(1.0)**2},  # For J=t=hbar=1
        result_tolerances={"probability": 0.05, "amplitude": 0.01},
        
        # Assessment
        verification_rules=[
            {"rule": "probabilities_sum_to_one", "tolerance": 0.01},
            {"rule": "matches_analytical", "tolerance": 0.05},
        ],
        
        common_mistakes=[
            {"mistake": "wrong_rotation_sign", "indicator": "P_0 and P_1 approximately swapped"},
            {"mistake": "degrees_instead_of_radians", "indicator": "Large deviation from expected"},
            {"mistake": "missing_factor_of_2", "indicator": "Oscillation frequency is half of expected"},
        ],
        
        feedback_messages={
            "correct": "Excellent! Your circuit correctly implements the two-site hopping dynamics.",
            "wrong_sign": "Check the sign of your rotation angle. Remember Qiskit's RX convention.",
            "wrong_magnitude": "Check the magnitude of your rotation angle. It should be -2Jt/ℏ.",
        },
        
        completion_criteria={"min_verification_score": 0.9},
        
        # Solution
        full_solution="""
**Complete Solution: Two-Site Quantum Hopping**

**Step 1: Hamiltonian in Matrix Form**

The Hamiltonian H = -J(|0⟩⟨1| + |1⟩⟨0|) is exactly the Pauli X matrix (up to constant):
H = -JX = -J[[0, 1], [1, 0]]

**Step 2: Time Evolution Operator**

U(t) = exp(-iHt/ℏ) = exp(iJXt/ℏ)

Using the identity exp(iθX) = cos(θ)I + i·sin(θ)X:
U(t) = cos(Jt/ℏ)I + i·sin(Jt/ℏ)X

**Step 3: Evolved State**

Applying to |ψ(0)⟩ = |0⟩:
|ψ(t)⟩ = U(t)|0⟩ = [cos(Jt/ℏ)I + i·sin(Jt/ℏ)X]|0⟩
       = cos(Jt/ℏ)|0⟩ + i·sin(Jt/ℏ)|1⟩

**Step 4: Probabilities**

P₀(t) = |⟨0|ψ(t)⟩|² = cos²(Jt/ℏ)
P₁(t) = |⟨1|ψ(t)⟩|² = sin²(Jt/ℏ)

**Step 5: Circuit Implementation**

Qiskit's RX gate is defined as: RX(θ) = exp(-iθX/2)

To implement exp(iJXt/ℏ), we need: exp(-iθX/2) = exp(iJXt/ℏ)
This gives: -θ/2 = Jt/ℏ, so θ = -2Jt/ℏ

**Circuit:**
1. Initialize qubit in |0⟩ (default)
2. Apply RX(-2Jt/ℏ)
3. Measure

For J = t = ℏ = 1:
- θ = -2 radians = -114.6°
- Expected: P₀ = cos²(1) ≈ 0.2919, P₁ = sin²(1) ≈ 0.7081
        """.strip(),
        
        solution_circuit_explanation="A single RX(-2Jt/ℏ) gate implements the entire evolution. The factor of 2 comes from Qiskit's RX definition.",
        
        # Metadata
        publication_status=PublicationStatus.PUBLISHED,
        author_notes="Complete problem with full analytical solution and verification.",
    )
    
    db.add(problem)
    db.commit()
    
    # Add progressive hints
    hints_data = [
        {
            "level": 1,
            "title": "Conceptual Prompt",
            "content": "Think about the hopping term |0⟩⟨1| + |1⟩⟨0|. What standard quantum operator has this form? Consider the Pauli matrices."
        },
        {
            "level": 2,
            "title": "Model Identification",
            "content": "The Hamiltonian is H = -JX, where X is the Pauli-X matrix. This is a rotation generator around the x-axis of the Bloch sphere."
        },
        {
            "level": 3,
            "title": "Mathematical Direction",
            "content": "Use the formula for exponentiating Pauli matrices: exp(iθX) = cos(θ)I + i·sin(θ)X. This follows from X² = I."
        },
        {
            "level": 4,
            "title": "Intermediate Step",
            "content": "The time-evolution operator is U(t) = exp(-iHt/ℏ) = exp(iJXt/ℏ) = cos(Jt/ℏ)I + i·sin(Jt/ℏ)X. Apply this to |0⟩."
        },
        {
            "level": 5,
            "title": "Near Solution",
            "content": "After applying U(t) to |0⟩, you get |ψ(t)⟩ = cos(Jt/ℏ)|0⟩ + i·sin(Jt/ℏ)|1⟩. The probabilities are the squared magnitudes. For the circuit, remember Qiskit's RX(θ) = exp(-iθX/2), so θ = -2Jt/ℏ."
        }
    ]
    
    for hint_data in hints_data:
        hint = Hint(problem_id=problem.id, **hint_data)
        db.add(hint)
    
    db.commit()
    print(f"✓ Created complete problem A01: Two-Site Quantum Hopping with {len(hints_data)} hints")
    return problem


def create_scaffolded_problems(db, categories):
    """
    Create remaining 99 problems with basic scaffolding.
    These have structure but incomplete educational content marked for later completion.
    """
    problems_data = []
    
    # Category A: Qubit States, Gates & Measurement (12 problems, A01 already created)
    for i in range(2, 13):
        problems_data.append({
            "problem_id": f"A{i:02d}",
            "category": "A",
            "title": f"Qubit State Problem {i}",
            "difficulty": DifficultyLevel.BEGINNER if i <= 6 else DifficultyLevel.INTERMEDIATE,
            "num_qubits": 1,
            "tags": ["state-preparation", "measurement", "single-qubit"],
        })
    
    # Category B: Superposition & Entanglement (12 problems)
    for i in range(1, 13):
        problems_data.append({
            "problem_id": f"B{i:02d}",
            "category": "B",
            "title": f"Superposition and Entanglement Problem {i}",
            "difficulty": DifficultyLevel.INTERMEDIATE,
            "num_qubits": 2 if i <= 8 else 3,
            "tags": ["superposition", "entanglement", "interference"],
        })
    
    # Category C: Spin-1/2 Dynamics (10 problems)
    for i in range(1, 11):
        problems_data.append({
            "problem_id": f"C{i:02d}",
            "category": "C",
            "title": f"Spin-1/2 Dynamics Problem {i}",
            "difficulty": DifficultyLevel.INTERMEDIATE,
            "num_qubits": 1,
            "tags": ["spin", "magnetic-field", "precession"],
        })
    
    # Category D: Two-Level Systems (12 problems)
    for i in range(1, 13):
        problems_data.append({
            "problem_id": f"D{i:02d}",
            "category": "D",
            "title": f"Two-Level System Problem {i}",
            "difficulty": DifficultyLevel.INTERMEDIATE if i <= 8 else DifficultyLevel.ADVANCED,
            "num_qubits": 1,
            "tags": ["two-level", "rabi", "driven-system"],
        })
    
    # Category E: Lattice Models & Quantum Hopping (12 problems)
    for i in range(1, 13):
        problems_data.append({
            "problem_id": f"E{i:02d}",
            "category": "E",
            "title": f"Lattice and Hopping Problem {i}",
            "difficulty": DifficultyLevel.INTERMEDIATE if i <= 8 else DifficultyLevel.ADVANCED,
            "num_qubits": 2 if i <= 6 else 3,
            "tags": ["hopping", "lattice", "transport"],
        })
    
    # Category F: Quantum Harmonic Oscillator (8 problems)
    for i in range(1, 9):
        problems_data.append({
            "problem_id": f"F{i:02d}",
            "category": "F",
            "title": f"Quantum Harmonic Oscillator Problem {i}",
            "difficulty": DifficultyLevel.ADVANCED,
            "num_qubits": 2 if i <= 4 else 3,
            "tags": ["harmonic-oscillator", "number-states", "coherent-states"],
        })
    
    # Category G: Tunnelling (8 problems)
    for i in range(1, 9):
        problems_data.append({
            "problem_id": f"G{i:02d}",
            "category": "G",
            "title": f"Tunnelling and Potential Problem {i}",
            "difficulty": DifficultyLevel.ADVANCED,
            "num_qubits": 2 if i <= 5 else 3,
            "tags": ["tunnelling", "potential", "double-well"],
        })
    
    # Category H: Multi-Qubit Systems (8 problems)
    for i in range(1, 9):
        problems_data.append({
            "problem_id": f"H{i:02d}",
            "category": "H",
            "title": f"Multi-Qubit System Problem {i}",
            "difficulty": DifficultyLevel.ADVANCED if i <= 5 else DifficultyLevel.EXPERT,
            "num_qubits": 2 if i <= 4 else 3,
            "tags": ["multi-qubit", "spin-chains", "interactions"],
        })
    
    # Category I: Quantum Walks (8 problems)
    for i in range(1, 9):
        problems_data.append({
            "problem_id": f"I{i:02d}",
            "category": "I",
            "title": f"Quantum Walk Problem {i}",
            "difficulty": DifficultyLevel.ADVANCED,
            "num_qubits": 2 if i <= 4 else 3,
            "tags": ["quantum-walk", "transport", "graphs"],
        })
    
    # Category J: Advanced Topics (10 problems)
    for i in range(1, 11):
        problems_data.append({
            "problem_id": f"J{i:02d}",
            "category": "J",
            "title": f"Advanced Topic Problem {i}",
            "difficulty": DifficultyLevel.EXPERT,
            "num_qubits": 2 if i <= 5 else 3,
            "tags": ["trotter", "variational", "advanced"],
        })
    
    # Create all problems
    for pd in problems_data:
        problem = Problem(
            problem_id=pd["problem_id"],
            title=pd["title"],
            category_id=categories[pd["category"]].id,
            difficulty=pd["difficulty"],
            tags=pd["tags"],
            num_qubits=pd["num_qubits"],
            estimated_time_minutes=30,
            problem_statement=f"[Educational content for {pd['title']} to be completed by content authors]",
            hilbert_space_dimension=2 ** pd["num_qubits"],
            publication_status=PublicationStatus.DRAFT,
            author_notes="Scaffolded problem - educational content to be authored",
        )
        db.add(problem)
    
    db.commit()
    print(f"✓ Created {len(problems_data)} scaffolded problems (content marked for authoring)")


def seed_database():
    """Main seeding function."""
    print("=" * 60)
    print("SEEDING DATABASE: 100 Quantum Mechanics Problems")
    print("=" * 60)
    
    # Create tables
    Base.metadata.create_all(bind=engine)
    print("✓ Database tables created")
    
    db = SessionLocal()
    
    try:
        # Clear existing data
        db.query(Hint).delete()
        db.query(Problem).delete()
        db.query(Category).delete()
        db.commit()
        print("✓ Cleared existing data")
        
        # Create categories
        categories = create_categories(db)
        
        # Create complete demonstration problem (E01)
        create_two_site_hopping_problem(db, categories["A"])
        
        # Create remaining 99 scaffolded problems
        create_scaffolded_problems(db, categories)
        
        # Count results
        total_problems = db.query(Problem).count()
        total_categories = db.query(Category).count()
        total_hints = db.query(Hint).count()
        published_count = db.query(Problem).filter(Problem.publication_status == PublicationStatus.PUBLISHED).count()
        draft_count = db.query(Problem).filter(Problem.publication_status == PublicationStatus.DRAFT).count()
        
        print("\n" + "=" * 60)
        print("SEEDING COMPLETE")
        print("=" * 60)
        print(f"Categories: {total_categories}")
        print(f"Total Problems: {total_problems}")
        print(f"  - Published (complete): {published_count}")
        print(f"  - Draft (scaffolded): {draft_count}")
        print(f"Total Hints: {total_hints}")
        print("\nFirst demonstration problem: E01 (Two-Site Quantum Hopping)")
        print("Status: Ready for client demo")
        print("=" * 60)
        
    except Exception as e:
        print(f"❌ Error during seeding: {e}")
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
