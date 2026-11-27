import { useState } from 'react';
import { Play, Zap, Clock, Database } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useCircuitStore } from '../../stores/circuitStore';
import { circuitsApi } from '../../services/api';

interface SimulationPanelProps {
  problemId: string;
}

export default function SimulationPanel({ problemId }: SimulationPanelProps) {
  const { circuit, simulationResult, setSimulationResult, isSimulating, setIsSimulating } = useCircuitStore();
  const [shots, setShots] = useState(1024);
  const [useStatevector, setUseStatevector] = useState(false);
  
  const handleSimulate = async () => {
    if (circuit.gates.length === 0) {
      alert('Please add gates to your circuit first');
      return;
    }
    
    setIsSimulating(true);
    
    try {
      const result = await circuitsApi.simulate(circuit, shots, undefined, useStatevector);
      setSimulationResult(result);
    } catch (error: any) {
      console.error('Simulation failed:', error);
      alert(error.response?.data?.detail?.message || 'Simulation failed');
    } finally {
      setIsSimulating(false);
    }
  };
  
  const getProbabilityData = () => {
    if (!simulationResult?.probabilities) return [];
    
    return Object.entries(simulationResult.probabilities)
      .map(([state, probability]) => ({
        state,
        probability: Number(probability),
      }))
      .sort((a, b) => b.probability - a.probability);
  };
  
  return (
    <div className="space-y-6">
      {/* Simulation Controls */}
      <div className="card-glass p-6">
        <h2 className="text-2xl font-bold mb-6 flex items-center">
          <Play className="w-6 h-6 mr-2 text-quantum-cyan" />
          Execute Circuit
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium mb-2">
              Number of Shots
            </label>
            <input
              type="number"
              min="1"
              max="100000"
              step="128"
              value={shots}
              onChange={(e) => setShots(Number(e.target.value))}
              className="input-field"
              disabled={isSimulating}
            />
            <p className="text-xs text-gray-400 mt-1">
              More shots = better statistics (1024 recommended)
            </p>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">
              Simulation Mode
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => setUseStatevector(false)}
                className={`flex-1 px-4 py-2 rounded-lg font-medium transition-all ${
                  !useStatevector
                    ? 'bg-quantum-cyan text-white'
                    : 'bg-white/10 text-gray-400 hover:bg-white/20'
                }`}
                disabled={isSimulating}
              >
                Shot-based
              </button>
              <button
                onClick={() => setUseStatevector(true)}
                className={`flex-1 px-4 py-2 rounded-lg font-medium transition-all ${
                  useStatevector
                    ? 'bg-quantum-violet text-white'
                    : 'bg-white/10 text-gray-400 hover:bg-white/20'
                }`}
                disabled={isSimulating}
              >
                Statevector
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              {useStatevector ? 'Ideal quantum state (no noise)' : 'Measurement statistics'}
            </p>
          </div>
        </div>
        
        <button
          onClick={handleSimulate}
          disabled={isSimulating || circuit.gates.length === 0}
          className="btn-primary w-full"
        >
          {isSimulating ? (
            <>
              <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full inline-block mr-2"></div>
              Simulating on Qiskit Aer...
            </>
          ) : (
            <>
              <Zap className="w-4 h-4 inline mr-2" />
              Run Simulation
            </>
          )}
        </button>
      </div>
      
      {/* Results */}
      {simulationResult && simulationResult.success && (
        <div className="space-y-6">
          {/* Measurement Histogram */}
          <div className="card-glass p-6">
            <h3 className="text-xl font-bold mb-4">Measurement Results</h3>
            
            {simulationResult.probabilities && (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={getProbabilityData()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
                  <XAxis dataKey="state" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" label={{ value: 'Probability', angle: -90, position: 'insideLeft', fill: '#94a3b8' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      border: '1px solid #334155',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="probability" fill="url(#colorGradient)" />
                  <defs>
                    <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#00d4ff" stopOpacity={0.8} />
                      <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.8} />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            )}
            
            {simulationResult.measurement_counts && (
              <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
                {Object.entries(simulationResult.measurement_counts).map(([state, count]) => (
                  <div key={state} className="bg-white/5 p-3 rounded-lg">
                    <div className="text-quantum-cyan font-mono font-semibold">|{state}⟩</div>
                    <div className="text-2xl font-bold">{count}</div>
                    <div className="text-xs text-gray-400">
                      {((count / shots) * 100).toFixed(1)}%
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {/* Simulation Metadata */}
          <div className="card-glass p-6">
            <h3 className="text-xl font-bold mb-4">Simulation Details</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center space-x-3">
                <Clock className="w-5 h-5 text-quantum-cyan" />
                <div>
                  <div className="text-sm text-gray-400">Execution Time</div>
                  <div className="font-semibold">{simulationResult.execution_time_ms.toFixed(2)} ms</div>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <Database className="w-5 h-5 text-quantum-violet" />
                <div>
                  <div className="text-sm text-gray-400">Backend</div>
                  <div className="font-semibold">
                    {simulationResult.simulation_metadata.simulator || 'Qiskit Aer'}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <Zap className="w-5 h-5 text-quantum-cyan" />
                <div>
                  <div className="text-sm text-gray-400">Gate Count</div>
                  <div className="font-semibold">
                    {simulationResult.circuit_metadata.gate_count}
                  </div>
                </div>
              </div>
            </div>
            
            {simulationResult.qasm && (
              <details className="mt-4">
                <summary className="cursor-pointer text-sm text-quantum-cyan hover:text-quantum-violet">
                  View QASM Code
                </summary>
                <pre className="mt-2 p-4 bg-black/30 rounded-lg overflow-x-auto text-xs font-mono">
                  {simulationResult.qasm}
                </pre>
              </details>
            )}
          </div>
        </div>
      )}
      
      {simulationResult && !simulationResult.success && (
        <div className="card-glass p-6 border-red-500/50">
          <h3 className="text-xl font-bold text-red-400 mb-2">Simulation Failed</h3>
          <p className="text-gray-300">{simulationResult.error}</p>
        </div>
      )}
    </div>
  );
}
