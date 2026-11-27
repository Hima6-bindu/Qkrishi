import { useState, useEffect } from 'react';
import { Plus, Trash2, RotateCcw } from 'lucide-react';
import { useCircuitStore } from '../../stores/circuitStore';
import type { Gate } from '../../types';

interface CircuitEditorProps {
  numQubits: number;
}

const GATE_LIBRARY = [
  { type: 'H', label: 'H', description: 'Hadamard', color: 'bg-blue-500' },
  { type: 'X', label: 'X', description: 'Pauli-X', color: 'bg-green-500' },
  { type: 'Y', label: 'Y', description: 'Pauli-Y', color: 'bg-yellow-500' },
  { type: 'Z', label: 'Z', description: 'Pauli-Z', color: 'bg-purple-500' },
  { type: 'RX', label: 'RX', description: 'X-Rotation', color: 'bg-cyan-500', hasParam: true },
  { type: 'RY', label: 'RY', description: 'Y-Rotation', color: 'bg-teal-500', hasParam: true },
  { type: 'RZ', label: 'RZ', description: 'Z-Rotation', color: 'bg-indigo-500', hasParam: true },
  { type: 'CX', label: 'CX', description: 'CNOT', color: 'bg-red-500', isTwoQubit: true },
];

export default function CircuitEditor({ numQubits }: CircuitEditorProps) {
  const { circuit, initializeCircuit, addGate, removeGate, clearCircuit } = useCircuitStore();
  const [selectedGate, setSelectedGate] = useState<string | null>(null);
  const [rotationAngle, setRotationAngle] = useState<number>(0);
  const [targetQubit, setTargetQubit] = useState<number>(0);
  const [controlQubit, setControlQubit] = useState<number>(0);
  
  useEffect(() => {
    initializeCircuit(numQubits);
  }, [numQubits]);
  
  const handleAddGate = () => {
    if (!selectedGate) return;
    
    const gateType = GATE_LIBRARY.find(g => g.type === selectedGate);
    if (!gateType) return;
    
    const gate: Gate = {
      type: selectedGate,
      target_qubits: [targetQubit],
      control_qubits: gateType.isTwoQubit ? [controlQubit] : [],
      parameters: gateType.hasParam ? { theta: rotationAngle } : {},
    };
    
    addGate(gate);
  };
  
  const getGateLabel = (gate: Gate): string => {
    if (gate.type.startsWith('R') && gate.parameters?.theta !== undefined) {
      return `${gate.type}(${gate.parameters.theta.toFixed(2)})`;
    }
    return gate.type;
  };
  
  return (
    <div className="space-y-6">
      {/* Gate Palette */}
      <div className="card-glass p-6">
        <h3 className="text-xl font-bold mb-4">Gate Palette</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3 mb-6">
          {GATE_LIBRARY.map((gate) => (
            <button
              key={gate.type}
              onClick={() => setSelectedGate(gate.type)}
              className={`p-4 rounded-lg font-mono font-bold text-white transition-all ${
                selectedGate === gate.type
                  ? `${gate.color} ring-2 ring-white scale-105`
                  : `${gate.color} opacity-60 hover:opacity-100`
              }`}
              title={gate.description}
            >
              {gate.label}
            </button>
          ))}
        </div>
        
        {selectedGate && (
          <div className="bg-white/5 rounded-lg p-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Target Qubit</label>
                <select
                  value={targetQubit}
                  onChange={(e) => setTargetQubit(Number(e.target.value))}
                  className="input-field"
                >
                  {Array.from({ length: numQubits }, (_, i) => (
                    <option key={i} value={i}>
                      Qubit {i}
                    </option>
                  ))}
                </select>
              </div>
              
              {GATE_LIBRARY.find(g => g.type === selectedGate)?.isTwoQubit && (
                <div>
                  <label className="block text-sm font-medium mb-2">Control Qubit</label>
                  <select
                    value={controlQubit}
                    onChange={(e) => setControlQubit(Number(e.target.value))}
                    className="input-field"
                  >
                    {Array.from({ length: numQubits }, (_, i) => (
                      <option key={i} value={i}>
                        Qubit {i}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              
              {GATE_LIBRARY.find(g => g.type === selectedGate)?.hasParam && (
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Angle (radians)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={rotationAngle}
                    onChange={(e) => setRotationAngle(Number(e.target.value))}
                    className="input-field"
                    placeholder="0.0"
                  />
                </div>
              )}
            </div>
            
            <button onClick={handleAddGate} className="btn-primary">
              <Plus className="w-4 h-4 inline mr-2" />
              Add Gate to Circuit
            </button>
          </div>
        )}
      </div>
      
      {/* Circuit Visualization */}
      <div className="card-glass p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold">Your Circuit</h3>
          <button onClick={clearCircuit} className="btn-secondary text-sm">
            <RotateCcw className="w-4 h-4 inline mr-2" />
            Reset
          </button>
        </div>
        
        {circuit.gates.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <p>No gates added yet. Select a gate from the palette above.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Circuit Diagram (Simplified) */}
            <div className="bg-white/5 rounded-lg p-6 overflow-x-auto">
              <div className="font-mono text-sm space-y-2 min-w-max">
                {Array.from({ length: numQubits }, (_, qubitIdx) => (
                  <div key={qubitIdx} className="flex items-center space-x-2">
                    <span className="w-16 text-quantum-cyan">q[{qubitIdx}]:</span>
                    <div className="flex-1 border-t-2 border-gray-600 relative h-8 flex items-center space-x-2 px-2">
                      {circuit.gates.map((gate, gateIdx) => {
                        if (gate.target_qubits.includes(qubitIdx)) {
                          return (
                            <div
                              key={gateIdx}
                              className="bg-quantum-violet px-3 py-1 rounded text-white font-semibold text-xs"
                            >
                              {getGateLabel(gate)}
                            </div>
                          );
                        } else if (gate.control_qubits?.includes(qubitIdx)) {
                          return (
                            <div
                              key={gateIdx}
                              className="w-3 h-3 bg-white rounded-full border-2 border-quantum-cyan"
                            />
                          );
                        }
                        return null;
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Gate List */}
            <div>
              <h4 className="font-semibold mb-3">Gate Sequence:</h4>
              <div className="space-y-2">
                {circuit.gates.map((gate, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between bg-white/5 p-3 rounded-lg"
                  >
                    <div className="flex items-center space-x-4">
                      <span className="text-quantum-cyan font-mono font-semibold">
                        {idx + 1}.
                      </span>
                      <span className="font-semibold">{getGateLabel(gate)}</span>
                      <span className="text-gray-400 text-sm">
                        Target: q[{gate.target_qubits.join(', ')}]
                        {gate.control_qubits && gate.control_qubits.length > 0 && 
                          `, Control: q[${gate.control_qubits.join(', ')}]`
                        }
                      </span>
                    </div>
                    <button
                      onClick={() => removeGate(idx)}
                      className="text-red-400 hover:text-red-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Circuit Stats */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10">
              <div>
                <div className="text-sm text-gray-400">Total Gates</div>
                <div className="text-2xl font-bold text-quantum-cyan">{circuit.gates.length}</div>
              </div>
              <div>
                <div className="text-sm text-gray-400">Qubits</div>
                <div className="text-2xl font-bold text-quantum-violet">{circuit.num_qubits}</div>
              </div>
              <div>
                <div className="text-sm text-gray-400">Depth</div>
                <div className="text-2xl font-bold text-quantum-cyan">{circuit.gates.length}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
