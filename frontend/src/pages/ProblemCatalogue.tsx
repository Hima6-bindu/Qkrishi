import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Filter, Clock, Zap, Sparkles, Binary, Atom, Box } from 'lucide-react';
import { problemsApi } from '../services/api';
import type { Problem, DifficultyLevel } from '../types';

const DIFFICULTY_COLORS: Record<DifficultyLevel, string> = {
  beginner: 'from-green-400 to-emerald-500',
  intermediate: 'from-yellow-400 to-orange-500',
  advanced: 'from-orange-500 to-red-500',
  expert: 'from-red-500 to-pink-600',
};

const DIFFICULTY_GLOW: Record<DifficultyLevel, string> = {
  beginner: 'shadow-lg shadow-green-500/50',
  intermediate: 'shadow-lg shadow-yellow-500/50',
  advanced: 'shadow-lg shadow-orange-500/50',
  expert: 'shadow-lg shadow-red-500/50',
};

export default function ProblemCatalogue() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [problems, setProblems] = useState<Problem[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel[]>([]);
  
  useEffect(() => {
    // Load from URL params
    const categoryParam = searchParams.get('category');
    if (categoryParam) {
      setSelectedCategory(categoryParam);
    }
  }, [searchParams]);
  
  useEffect(() => {
    loadProblems();
  }, [page, searchQuery, selectedCategory, selectedDifficulty]);
  
  const loadProblems = async () => {
    setLoading(true);
    try {
      const filters: any = {
        page,
        page_size: 20,
      };
      
      if (searchQuery) filters.search = searchQuery;
      if (selectedCategory) filters.category = selectedCategory;
      if (selectedDifficulty.length > 0) filters.difficulty = selectedDifficulty;
      
      const response = await problemsApi.list(filters);
      setProblems(response.items);
      setTotal(response.total);
    } catch (error) {
      console.error('Failed to load problems:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadProblems();
  };
  
  const toggleDifficulty = (difficulty: DifficultyLevel) => {
    setSelectedDifficulty(prev =>
      prev.includes(difficulty)
        ? prev.filter(d => d !== difficulty)
        : [...prev, difficulty]
    );
    setPage(1);
  };
  
  return (
    <div className="container mx-auto px-4 py-12">
      {/* Header - Quantum Style */}
      <div className="text-center mb-12 animate-fade-in-up">
        <div className="inline-flex items-center space-x-3 mb-6">
          <Binary className="w-12 h-12 text-cyan-400 animate-pulse" />
          <Atom className="w-16 h-16 text-purple-400 animate-spin-slow" />
          <Box className="w-12 h-12 text-pink-400 animate-pulse" />
        </div>
        <h1 className="text-6xl font-black mb-4 bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent neon-text">
          Quantum Problem Archive
        </h1>
        <p className="text-xl text-gray-300 max-w-3xl mx-auto">
          <span className="text-cyan-400 font-bold">{total}</span> quantum mechanics problems • 
          <span className="text-purple-400 font-bold"> 10</span> topic families • 
          <span className="text-pink-400 font-bold"> Real</span> quantum simulation
        </p>
      </div>
      
      {/* Quantum Control Panel - Filters */}
      <div className="card-glass p-8 mb-12 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500"></div>
        
        <form onSubmit={handleSearch} className="mb-6">
          <div className="relative group">
            <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 text-cyan-400 w-6 h-6 group-focus-within:scale-110 transition-transform" />
            <input
              type="text"
              placeholder="Search quantum problems by title, description, or problem ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field pl-16 w-full text-lg"
            />
            <Sparkles className="absolute right-5 top-1/2 transform -translate-y-1/2 text-purple-400 w-5 h-5 animate-pulse" />
          </div>
        </form>
        
        <div className="flex flex-wrap gap-6">
          {/* Category Filter */}
          <div className="flex-1 min-w-[300px]">
            <label className="flex items-center space-x-2 text-sm font-bold mb-3 text-cyan-400">
              <Filter className="w-4 h-4" />
              <span>Topic Family</span>
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => { setSelectedCategory(e.target.value); setPage(1); }}
              className="input-field w-full"
            >
              <option value="">All Categories</option>
              <option value="A">A - Qubit States & Gates</option>
              <option value="B">B - Superposition & Entanglement</option>
              <option value="C">C - Spin-1/2 Dynamics</option>
              <option value="D">D - Two-Level Systems</option>
              <option value="E">E - Lattice Models</option>
              <option value="F">F - Harmonic Oscillator</option>
              <option value="G">G - Tunnelling</option>
              <option value="H">H - Multi-Qubit Systems</option>
              <option value="I">I - Quantum Walks</option>
              <option value="J">J - Advanced Topics</option>
            </select>
          </div>
          
          {/* Difficulty Filter */}
          <div className="flex-1 min-w-[300px]">
            <label className="flex items-center space-x-2 text-sm font-bold mb-3 text-purple-400">
              <Zap className="w-4 h-4" />
              <span>Difficulty Level</span>
            </label>
            <div className="flex gap-3 flex-wrap">
              {(['beginner', 'intermediate', 'advanced', 'expert'] as DifficultyLevel[]).map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => toggleDifficulty(diff)}
                  className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all transform hover:scale-105 ${
                    selectedDifficulty.includes(diff)
                      ? `bg-gradient-to-r ${DIFFICULTY_COLORS[diff]} text-white ${DIFFICULTY_GLOW[diff]}`
                      : 'bg-white/5 text-gray-400 hover:bg-white/10 border border-gray-700'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      {/* Results */}
      {loading ? (
        <div className="text-center py-20">
          <div className="relative inline-block mb-6">
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-purple-600 blur-3xl opacity-50 animate-pulse"></div>
            <Atom className="w-20 h-20 text-cyan-400 relative animate-spin-slow" />
          </div>
          <p className="text-xl text-gray-300 font-semibold">Initializing quantum problem database...</p>
        </div>
      ) : (
        <>
          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="px-6 py-3 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-500/50 rounded-2xl">
                <span className="text-white font-bold text-lg">
                  Showing <span className="text-cyan-400">{problems.length}</span> of <span className="text-purple-400">{total}</span> problems
                </span>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {problems.map((problem, idx) => (
              <Link
                key={problem.id}
                to={`/problems/${problem.problem_id}`}
                className="card p-8 group cursor-pointer relative overflow-hidden animate-fade-in-up"
                style={{animationDelay: `${idx * 0.05}s`}}
              >
                {/* Quantum Glow Effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                {/* Header */}
                <div className="flex items-start justify-between mb-4 relative">
                  <div className="flex items-center space-x-2">
                    <Binary className="w-5 h-5 text-cyan-400" />
                    <span className="text-cyan-400 font-mono text-lg font-bold">
                      {problem.problem_id}
                    </span>
                  </div>
                  <span className={`px-3 py-1.5 rounded-xl text-xs text-white font-bold bg-gradient-to-r ${DIFFICULTY_COLORS[problem.difficulty]} ${DIFFICULTY_GLOW[problem.difficulty]}`}>
                    {problem.difficulty}
                  </span>
                </div>
                
                {/* Title */}
                <h3 className="text-xl font-bold mb-3 group-hover:text-cyan-400 transition-colors leading-tight">
                  {problem.title}
                </h3>
                
                {/* Category */}
                <div className="mb-4 flex items-center space-x-2">
                  <Atom className="w-4 h-4 text-purple-400" />
                  <p className="text-sm text-purple-300 font-semibold">
                    {problem.category_name || `Category ${problem.category_code}`}
                  </p>
                </div>
                
                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-5">
                  {problem.tags.slice(0, 3).map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 rounded-lg text-xs text-cyan-300 font-semibold"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                
                {/* Footer */}
                <div className="flex items-center justify-between pt-4 border-t border-cyan-500/20 relative">
                  <div className="flex items-center space-x-2 text-gray-300">
                    <Zap className="w-5 h-5 text-yellow-400" />
                    <span className="font-bold">{problem.num_qubits} qubit{problem.num_qubits > 1 ? 's' : ''}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-gray-300">
                    <Clock className="w-5 h-5 text-blue-400" />
                    <span className="font-bold">{problem.estimated_time_minutes} min</span>
                  </div>
                </div>
                
                {/* Hover Sparkles */}
                <Sparkles className="absolute top-4 right-4 w-6 h-6 text-pink-400 opacity-0 group-hover:opacity-100 animate-pulse transition-opacity" />
              </Link>
            ))}
          </div>
          
          {/* Pagination */}
          {total > 20 && (
            <div className="flex items-center justify-center space-x-4">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-secondary text-lg px-8 py-3 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <div className="px-8 py-3 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border-2 border-cyan-500/50 rounded-2xl">
                <span className="text-white font-bold text-lg">
                  Page <span className="text-cyan-400">{page}</span> of <span className="text-purple-400">{Math.ceil(total / 20)}</span>
                </span>
              </div>
              <button
                onClick={() => setPage(p => p + 1)}
                disabled={page >= Math.ceil(total / 20)}
                className="btn-secondary text-lg px-8 py-3 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
