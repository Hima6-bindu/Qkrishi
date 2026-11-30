// Core types for the quantum learning platform

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';
export type PublicationStatus = 'draft' | 'review' | 'approved' | 'published';

export interface User {
  id: number;
  email: string;
  username: string;
  full_name?: string | null;
  subscription_plan: string;
  subscription_end?: string | null;
}

export interface Problem {
  id: number;
  problem_id: string;
  title: string;
  category_code: string;
  category_name?: string;
  difficulty: DifficultyLevel;
  tags: string[];
  num_qubits: number;
  estimated_time_minutes: number;
  prerequisites: string[];
  publication_status: PublicationStatus;
  
  // Full details (optional, loaded when viewing problem)
  problem_statement?: string;
  physical_interpretation?: string;
  learning_objectives?: string;
  hamiltonian?: string;
  initial_state?: string;
  circuit_strategy?: string;
  full_solution?: string;
}

export interface ProblemDetails extends Problem {
  problem_statement: string;
  physical_interpretation: string;
  system_description?: string;
  assumptions?: string;
  parameters?: Record<string, any>;
  initial_conditions?: string;
  hilbert_space_dimension: number;
  basis_convention?: string;
  hamiltonian: string;
  hamiltonian_matrix?: number[][];
  initial_state: string;
  initial_state_vector?: any[];
  target_observables?: any[];
  derivation_steps?: any[];
  final_expressions?: string;
  circuit_strategy: string;
  gate_set: string[];
  reference_circuit?: any;
  expected_probabilities?: Record<string, number>;
  full_solution: string;
  hints: Hint[];
}

export interface Hint {
  id: number;
  level: number;
  title: string;
  content: string;
  diagram_url?: string;
}

export interface Category {
  id: number;
  code: string;
  name: string;
  description: string;
  sort_order: number;
  problem_count: number;
}

export interface Gate {
  type: string;
  target_qubits: number[];
  control_qubits?: number[];
  parameters?: Record<string, number>;
  label?: string;
}

export interface Circuit {
  num_qubits: number;
  num_classical_bits: number;
  gates: Gate[];
  measurements?: Record<number, number>;
  metadata?: Record<string, any>;
}

export interface SimulationResult {
  success: boolean;
  measurement_counts?: Record<string, number>;
  probabilities?: Record<string, number>;
  statevector?: any[];
  execution_time_ms: number;
  circuit_metadata: Record<string, any>;
  simulation_metadata: Record<string, any>;
  qasm?: string;
  error?: string;
}

export interface VerificationResult {
  is_correct: boolean;
  verification_score: number;
  feedback: string;
  analytical_values: Record<string, any>;
  simulated_values: Record<string, any>;
  differences: Record<string, any>;
  common_mistakes_detected: string[];
}

export interface ProblemFilters {
  search?: string;
  category?: string;
  difficulty?: DifficultyLevel[];
  tags?: string[];
  min_qubits?: number;
  max_qubits?: number;
  page?: number;
  page_size?: number;
}
