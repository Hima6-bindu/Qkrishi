import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { 
  BookOpen, 
  Lightbulb, 
  Atom, 
  Play, 
  CheckCircle, 
  AlertCircle,
  ChevronRight,
  Zap,
  Binary,
  Sparkles,
  Crown,
  Lock
} from 'lucide-react';
import { problemsApi } from '../services/api';
import type { ProblemDetails } from '../types';
import MathematicalWorkspace from '../components/workspace/MathematicalWorkspace';
import CircuitEditor from '../components/circuit/CircuitEditor';
import SimulationPanel from '../components/simulation/SimulationPanel';
import VerificationPanel from '../components/verification/VerificationPanel';
import PremiumUpgradeModal from '../components/subscription/PremiumUpgradeModal';
import { useSubscription } from '../contexts/SubscriptionContext';

type WorkspaceTab = 'understand' | 'derive' | 'circuit' | 'simulate' | 'verify' | 'solution';

export default function ProblemWorkspace() {
  const { problemId } = useParams<{ problemId: string }>();
  const [problem, setProblem] = useState<ProblemDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('understand');
  const [revealedHints, setRevealedHints] = useState<number[]>([]);
  const [solutionRevealed, setSolutionRevealed] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const { isPremium } = useSubscription();
  
  useEffect(() => {
    if (problemId) {
      loadProblem();
    }
  }, [problemId, isPremium]); // Reload when subscription status changes
  
  const loadProblem = async () => {
    if (!problemId) return;
    
    setLoading(true);
    try {
      const subscriptionStatus = isPremium ? 'premium' : 'free';
      const data = await problemsApi.get(problemId, subscriptionStatus);
      setProblem(data);
    } catch (error) {
      console.error('Failed to load problem:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const revealHint = (level: number) => {
    if (!revealedHints.includes(level)) {
      setRevealedHints([...revealedHints, level]);
    }
  };
  
  const tabs: Array<{ id: WorkspaceTab; label: string; icon: any; premium?: boolean }> = [
    { id: 'understand', label: 'Understand', icon: BookOpen },
    { id: 'derive', label: 'Derive', icon: Lightbulb },
    { id: 'circuit', label: 'Circuit', icon: Atom },
    { id: 'simulate', label: 'Simulate', icon: Play },
    { id: 'verify', label: 'Verify', icon: CheckCircle },
    { id: 'solution', label: 'Solution', icon: AlertCircle, premium: true },
  ];
  
  if (loading) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <div className="relative inline-block mb-8">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-purple-600 blur-3xl opacity-50 animate-pulse"></div>
          <Atom className="w-24 h-24 text-cyan-400 relative animate-spin-slow" />
        </div>
        <p className="text-2xl text-gray-300 font-semibold">Initializing quantum workspace...</p>
      </div>
    );
  }
  
  if (!problem) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <AlertCircle className="w-20 h-20 text-red-500 mx-auto mb-6" />
        <h2 className="text-3xl font-bold mb-4">Problem Not Found</h2>
        <p className="text-xl text-gray-400">The quantum problem you're looking for doesn't exist in our database.</p>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen">
      {/* Premium Quantum Lab Header */}
      <div className="relative bg-gradient-to-r from-slate-900/95 via-slate-900/90 to-slate-900/95 backdrop-blur-xl border-b-2 border-cyan-500/30 py-8 shadow-2xl shadow-cyan-500/10">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-purple-500/5 to-pink-500/5"></div>
        <div className="container mx-auto px-4 relative">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-3 mb-3">
                <Binary className="w-6 h-6 text-cyan-400 animate-pulse" />
                <span className="text-cyan-400 font-mono text-lg font-bold">
                  {problem.problem_id}
                </span>
                <Sparkles className="w-5 h-5 text-purple-400 animate-pulse" />
              </div>
              <h1 className="text-4xl font-black mb-3 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                {problem.title}
              </h1>
              <div className="flex items-center space-x-2">
                <Atom className="w-5 h-5 text-purple-400" />
                <p className="text-purple-300 font-semibold text-lg">{problem.category_name}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-400 mb-2 font-semibold">Difficulty Level</div>
              <span className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl text-lg font-bold shadow-lg shadow-purple-500/50">
                {problem.difficulty}
              </span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Premium Tab Navigation */}
      <div className="bg-gradient-to-r from-slate-900/80 via-slate-800/80 to-slate-900/80 backdrop-blur-2xl border-b-2 border-purple-500/20 sticky top-0 z-40 shadow-xl">
        <div className="container mx-auto px-4">
          <div className="flex space-x-2 overflow-x-auto">
            {tabs.map((tab, idx) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-8 py-5 font-bold transition-all relative transform hover:scale-105 whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'text-white bg-gradient-to-r from-cyan-500/20 to-purple-500/20'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${activeTab === tab.id ? 'text-cyan-400' : ''}`} />
                  <span>{tab.label}</span>
                  {tab.premium && !isPremium && (
                    <Crown className="w-4 h-4 text-yellow-400 animate-pulse" />
                  )}
                  {activeTab === tab.id && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 shadow-lg shadow-cyan-500/50"></div>
                  )}
                  {activeTab === tab.id && <Zap className="w-4 h-4 text-yellow-400 animate-pulse" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      
      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        {activeTab === 'understand' && (
          <div className="max-w-4xl mx-auto">
            <div className="card-glass p-8 mb-6">
              <h2 className="text-2xl font-bold mb-4 flex items-center">
                <BookOpen className="w-6 h-6 mr-2 text-quantum-cyan" />
                Problem Statement
              </h2>
              <div className="prose prose-invert max-w-none">
                <div className="whitespace-pre-wrap text-gray-300">
                  {problem.problem_statement}
                </div>
              </div>
            </div>
            
            {problem.physical_interpretation && (
              <div className="card-glass p-8 mb-6">
                <h2 className="text-xl font-bold mb-4">Physical Interpretation</h2>
                <div className="whitespace-pre-wrap text-gray-300">
                  {problem.physical_interpretation}
                </div>
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {problem.hamiltonian && (
                <div className="card-glass p-6">
                  <h3 className="font-semibold mb-3">Hamiltonian</h3>
                  <MathematicalWorkspace latex={problem.hamiltonian} />
                </div>
              )}
              
              {problem.initial_state && (
                <div className="card-glass p-6">
                  <h3 className="font-semibold mb-3">Initial State</h3>
                  <MathematicalWorkspace latex={problem.initial_state} />
                </div>
              )}
            </div>
          </div>
        )}
        
        {activeTab === 'derive' && (
          <div className="max-w-4xl mx-auto">
            <div className="card-glass p-8 mb-6">
              <h2 className="text-2xl font-bold mb-4 flex items-center">
                <Lightbulb className="w-6 h-6 mr-2 text-quantum-cyan" />
                Analytical Derivation
              </h2>
              <p className="text-gray-400 mb-6">
                Work through the analytical solution step-by-step. Request hints when you need guidance.
              </p>
              
              {/* Progressive Hints */}
              {problem.hints && problem.hints.length > 0 && (
                <div className="space-y-4">
                  {problem.hints.map((hint) => (
                    <div key={hint.id} className="border border-white/10 rounded-lg overflow-hidden">
                      {revealedHints.includes(hint.level) ? (
                        <div className="p-6 bg-white/5">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="font-semibold text-quantum-cyan">
                              Hint {hint.level}: {hint.title}
                            </h4>
                          </div>
                          <div className="text-gray-300">{hint.content}</div>
                        </div>
                      ) : (
                        <button
                          onClick={() => revealHint(hint.level)}
                          className="w-full p-4 text-left hover:bg-white/5 transition-all flex items-center justify-between"
                        >
                          <span className="text-gray-400">
                            Hint {hint.level}: {hint.title}
                          </span>
                          <ChevronRight className="w-5 h-5 text-gray-500" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {problem.final_expressions && (
              <div className="card-glass p-8">
                <h3 className="text-xl font-bold mb-4">Expected Result</h3>
                <MathematicalWorkspace latex={problem.final_expressions} />
              </div>
            )}
          </div>
        )}
        
        {activeTab === 'circuit' && (
          <div className="max-w-6xl mx-auto">
            <div className="card-glass p-8 mb-6">
              <h2 className="text-2xl font-bold mb-4 flex items-center">
                <Atom className="w-6 h-6 mr-2 text-quantum-cyan" />
                Circuit Construction
              </h2>
              {problem.circuit_strategy && (
                <div className="mb-6 p-4 bg-white/5 rounded-lg">
                  <h4 className="font-semibold mb-2">Strategy:</h4>
                  <p className="text-gray-300 whitespace-pre-wrap">{problem.circuit_strategy}</p>
                </div>
              )}
            </div>
            
            <CircuitEditor numQubits={problem.num_qubits} />
          </div>
        )}
        
        {activeTab === 'simulate' && (
          <div className="max-w-6xl mx-auto">
            <SimulationPanel problemId={problem.problem_id} />
          </div>
        )}
        
        {activeTab === 'verify' && (
          <div className="max-w-6xl mx-auto">
            <VerificationPanel problemId={problem.problem_id} problem={problem} />
          </div>
        )}
        
        {activeTab === 'solution' && (
          <div className="max-w-4xl mx-auto">
            {!isPremium ? (
              <div className="card-glass p-12 text-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/5 via-orange-500/5 to-pink-500/5 animate-pulse"></div>
                <div className="relative">
                  <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-3xl mb-6 shadow-2xl shadow-yellow-500/50 animate-pulse">
                    <Lock className="w-12 h-12 text-white" />
                  </div>
                  <h2 className="text-4xl font-black mb-4 bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
                    Premium Feature
                  </h2>
                  <p className="text-xl text-gray-300 mb-6 max-w-2xl mx-auto">
                    Complete problem solutions with step-by-step explanations are available exclusively for Premium members.
                  </p>
                  <div className="grid grid-cols-3 gap-4 max-w-xl mx-auto mb-8">
                    {[
                      { icon: '📖', text: 'Full Solutions' },
                      { icon: '💡', text: 'Detailed Explanations' },
                      { icon: '🎓', text: 'Learning Resources' }
                    ].map((item, idx) => (
                      <div key={idx} className="p-4 bg-white/5 rounded-xl">
                        <div className="text-3xl mb-2">{item.icon}</div>
                        <div className="text-sm font-semibold text-gray-300">{item.text}</div>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-center space-x-3 mb-6">
                    <span className="text-5xl font-black text-white">$50</span>
                    <span className="text-gray-400 text-xl">/month</span>
                  </div>
                  <button
                    onClick={() => setShowUpgradeModal(true)}
                    className="btn-primary text-xl px-12 py-5 inline-flex items-center space-x-3 bg-gradient-to-r from-yellow-400 via-orange-500 to-pink-500 hover:from-yellow-500 hover:via-orange-600 hover:to-pink-600 shadow-2xl shadow-yellow-500/50 hover:shadow-yellow-500/70"
                  >
                    <Crown className="w-6 h-6" />
                    <span>Upgrade to Premium</span>
                    <Sparkles className="w-6 h-6 animate-pulse" />
                  </button>
                  <p className="text-sm text-gray-500 mt-6">
                    Unlock all 100 problem solutions instantly
                  </p>
                </div>
              </div>
            ) : !solutionRevealed ? (
              <div className="card-glass p-12 text-center">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-4">Complete Solution</h2>
                <p className="text-gray-400 mb-6">
                  Make sure you've attempted the problem before revealing the solution.
                  This will show the complete derivation and circuit implementation.
                </p>
                <button
                  onClick={() => setSolutionRevealed(true)}
                  className="btn-primary"
                >
                  Reveal Solution
                </button>
              </div>
            ) : (
              <div className="card-glass p-8">
                <h2 className="text-2xl font-bold mb-6 flex items-center">
                  <CheckCircle className="w-6 h-6 mr-2 text-green-500" />
                  Complete Solution
                </h2>
                <div className="prose prose-invert max-w-none">
                  <div className="whitespace-pre-wrap text-gray-300">
                    {problem.full_solution}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* Premium Upgrade Modal */}
      <PremiumUpgradeModal isOpen={showUpgradeModal} onClose={() => setShowUpgradeModal(false)} />
    </div>
  );
}
