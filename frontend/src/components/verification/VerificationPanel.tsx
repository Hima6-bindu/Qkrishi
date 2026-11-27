import { useState } from 'react';
import { CheckCircle, XCircle, AlertTriangle, TrendingUp } from 'lucide-react';
import { useCircuitStore } from '../../stores/circuitStore';
import { circuitsApi } from '../../services/api';
import type { ProblemDetails } from '../../types';

interface VerificationPanelProps {
  problemId: string;
  problem: ProblemDetails;
}

export default function VerificationPanel({ problemId, problem }: VerificationPanelProps) {
  const { circuit, simulationResult, verificationResult, setVerificationResult } = useCircuitStore();
  const [isVerifying, setIsVerifying] = useState(false);
  const [physicalParams, setPhysicalParams] = useState<Record<string, number>>({
    J: 1.0,
    t: 1.0,
    hbar: 1.0,
  });
  
  const handleVerify = async () => {
    if (!simulationResult || !simulationResult.success) {
      alert('Please run a simulation first');
      return;
    }
    
    setIsVerifying(true);
    
    try {
      const result = await circuitsApi.verify(
        problemId,
        simulationResult,
        circuit,
        physicalParams
      );
      setVerificationResult(result);
    } catch (error: any) {
      console.error('Verification failed:', error);
      alert('Verification failed');
    } finally {
      setIsVerifying(false);
    }
  };
  
  return (
    <div className="space-y-6">
      {/* Verification Controls */}
      <div className="card-glass p-6">
        <h2 className="text-2xl font-bold mb-6 flex items-center">
          <CheckCircle className="w-6 h-6 mr-2 text-quantum-cyan" />
          Verify Results
        </h2>
        
        {problem.parameters && Object.keys(problem.parameters).length > 0 && (
          <div className="mb-6">
            <h4 className="font-semibold mb-3">Physical Parameters</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Object.entries(problem.parameters).map(([key, paramDef]: [string, any]) => (
                <div key={key}>
                  <label className="block text-sm font-medium mb-2">
                    {key} {paramDef.unit && `(${paramDef.unit})`}
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={physicalParams[key] || paramDef.value}
                    onChange={(e) => setPhysicalParams({
                      ...physicalParams,
                      [key]: Number(e.target.value)
                    })}
                    className="input-field"
                  />
                  {paramDef.description && (
                    <p className="text-xs text-gray-400 mt-1">{paramDef.description}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
        
        <button
          onClick={handleVerify}
          disabled={isVerifying || !simulationResult}
          className="btn-primary w-full"
        >
          {isVerifying ? (
            <>
              <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full inline-block mr-2"></div>
              Verifying...
            </>
          ) : (
            <>
              <TrendingUp className="w-4 h-4 inline mr-2" />
              Verify Against Analytical Solution
            </>
          )}
        </button>
      </div>
      
      {/* Verification Results */}
      {verificationResult && (
        <div className="space-y-6">
          {/* Correctness Status */}
          <div className={`card-glass p-6 ${
            verificationResult.is_correct 
              ? 'border-green-500/50' 
              : 'border-yellow-500/50'
          }`}>
            <div className="flex items-start space-x-4">
              {verificationResult.is_correct ? (
                <CheckCircle className="w-8 h-8 text-green-400 flex-shrink-0 mt-1" />
              ) : (
                <AlertTriangle className="w-8 h-8 text-yellow-400 flex-shrink-0 mt-1" />
              )}
              
              <div className="flex-1">
                <h3 className="text-2xl font-bold mb-2">
                  {verificationResult.is_correct ? 'Correct!' : 'Needs Improvement'}
                </h3>
                
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-400">Verification Score</span>
                    <span className="font-bold text-quantum-cyan">
                      {(verificationResult.verification_score * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-quantum-cyan to-quantum-violet rounded-full transition-all duration-500"
                      style={{ width: `${verificationResult.verification_score * 100}%` }}
                    />
                  </div>
                </div>
                
                <div className="prose prose-invert">
                  <p className="whitespace-pre-wrap text-gray-300">
                    {verificationResult.feedback}
                  </p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Comparison Table */}
          <div className="card-glass p-6">
            <h3 className="text-xl font-bold mb-4">Analytical vs Simulated</h3>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">Observable</th>
                    <th className="text-right py-3 px-4 text-gray-400 font-medium">Analytical</th>
                    <th className="text-right py-3 px-4 text-gray-400 font-medium">Simulated</th>
                    <th className="text-right py-3 px-4 text-gray-400 font-medium">Difference</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(verificationResult.analytical_values).map(([key, value]: [string, any]) => {
                    if (typeof value === 'object') return null;
                    
                    const simValue = verificationResult.simulated_values[key];
                    const diff = verificationResult.differences[`${key}_diff`];
                    
                    return (
                      <tr key={key} className="border-b border-white/5">
                        <td className="py-3 px-4 font-mono">{key}</td>
                        <td className="py-3 px-4 text-right font-mono text-quantum-cyan">
                          {typeof value === 'number' ? value.toFixed(4) : String(value)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-quantum-violet">
                          {typeof simValue === 'number' ? simValue.toFixed(4) : String(simValue)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono">
                          {diff !== undefined ? (
                            <span className={diff < 0.05 ? 'text-green-400' : 'text-yellow-400'}>
                              {diff.toFixed(4)}
                            </span>
                          ) : '-'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
          
          {/* Common Mistakes */}
          {verificationResult.common_mistakes_detected.length > 0 && (
            <div className="card-glass p-6 border-yellow-500/50">
              <h3 className="text-xl font-bold mb-4 flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2 text-yellow-400" />
                Common Mistakes Detected
              </h3>
              <ul className="space-y-2">
                {verificationResult.common_mistakes_detected.map((mistake, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <span className="text-yellow-400">•</span>
                    <span className="text-gray-300">
                      {mistake.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
