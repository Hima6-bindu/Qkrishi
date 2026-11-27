import { create } from 'zustand';
import type { Circuit, Gate, SimulationResult, VerificationResult } from '../types';

interface CircuitState {
  circuit: Circuit;
  simulationResult: SimulationResult | null;
  verificationResult: VerificationResult | null;
  isSimulating: boolean;
  
  // Actions
  initializeCircuit: (numQubits: number, numClassicalBits?: number) => void;
  addGate: (gate: Gate) => void;
  removeGate: (index: number) => void;
  updateGate: (index: number, gate: Gate) => void;
  clearCircuit: () => void;
  setSimulationResult: (result: SimulationResult | null) => void;
  setVerificationResult: (result: VerificationResult | null) => void;
  setIsSimulating: (isSimulating: boolean) => void;
}

export const useCircuitStore = create<CircuitState>((set) => ({
  circuit: {
    num_qubits: 1,
    num_classical_bits: 1,
    gates: [],
    measurements: { 0: 0 },
  },
  simulationResult: null,
  verificationResult: null,
  isSimulating: false,
  
  initializeCircuit: (numQubits: number, numClassicalBits: number = 1) => 
    set({
      circuit: {
        num_qubits: numQubits,
        num_classical_bits: numClassicalBits,
        gates: [],
        measurements: Object.fromEntries(
          Array.from({ length: numQubits }, (_, i) => [i, i])
        ),
      },
      simulationResult: null,
      verificationResult: null,
    }),
  
  addGate: (gate: Gate) =>
    set((state) => ({
      circuit: {
        ...state.circuit,
        gates: [...state.circuit.gates, gate],
      },
    })),
  
  removeGate: (index: number) =>
    set((state) => ({
      circuit: {
        ...state.circuit,
        gates: state.circuit.gates.filter((_, i) => i !== index),
      },
    })),
  
  updateGate: (index: number, gate: Gate) =>
    set((state) => ({
      circuit: {
        ...state.circuit,
        gates: state.circuit.gates.map((g, i) => (i === index ? gate : g)),
      },
    })),
  
  clearCircuit: () =>
    set((state) => ({
      circuit: {
        ...state.circuit,
        gates: [],
      },
      simulationResult: null,
      verificationResult: null,
    })),
  
  setSimulationResult: (result: SimulationResult | null) =>
    set({ simulationResult: result }),
  
  setVerificationResult: (result: VerificationResult | null) =>
    set({ verificationResult: result }),
  
  setIsSimulating: (isSimulating: boolean) =>
    set({ isSimulating }),
}));
