import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, BookOpen, Atom, Zap, LogOut } from 'lucide-react';
import QuantumLabBackground from '../background/QuantumLabBackground';
import { useAuth } from '../../contexts/AuthContext';

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, signOut } = useAuth();
  
  const handleSignOut = () => {
    signOut();
    navigate('/signin');
  };
  
  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };
  
  return (
    <div className="min-h-screen flex flex-col relative bg-black text-gray-100">
      {/* Advanced Quantum Lab Background */}
      <QuantumLabBackground />
      
      {/* Header */}
      <header className="bg-slate-900/80 backdrop-blur-2xl border-b border-cyan-500/20 sticky top-0 z-50 shadow-lg shadow-cyan-500/5">
        <div className="container mx-auto px-4 py-3 sm:py-4">
          <div className="flex items-center justify-between">
            <Link to="/dashboard" className="flex items-center space-x-3 group">
              <div className="bg-gradient-to-br from-cyan-500 to-purple-600 p-2.5 rounded-xl shadow-lg shadow-cyan-500/30 group-hover:shadow-cyan-500/60 transition-all duration-300 group-hover:scale-105 transform">
                <Atom className="w-6 h-6 text-white animate-spin-slow" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                  Quantum Learning
                </h1>
                <div className="flex items-center space-x-1 text-xs text-gray-400">
                  <Zap className="w-3 h-3 text-cyan-400" />
                  <span>Mechanics to Circuits</span>
                </div>
              </div>
            </Link>
            
            <nav className="flex items-center space-x-3 sm:space-x-4">
              <Link
                to="/dashboard"
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-300 ${
                  isActive('/dashboard')
                    ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-500/50 text-white shadow-lg shadow-cyan-500/10'
                    : 'text-gray-300 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <Home className="w-4 h-4 text-cyan-400" />
                <span className="text-sm font-semibold">Dashboard</span>
              </Link>
              
              <Link
                to="/problems"
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-300 ${
                  isActive('/problems')
                    ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-500/50 text-white shadow-lg shadow-cyan-500/10'
                    : 'text-gray-300 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <BookOpen className="w-4 h-4 text-purple-400" />
                <span className="text-sm font-semibold">Problems</span>
              </Link>

              {/* Auth Section */}
              {isAuthenticated ? (
                <div className="flex items-center space-x-3 ml-2 pl-3 border-l border-slate-700">
                  <div className="flex items-center space-x-2.5 bg-slate-800/60 px-3 py-1.5 rounded-xl border border-slate-700/50">
                    <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white shadow-sm">
                      {(user?.full_name || user?.username || 'U').charAt(0).toUpperCase()}
                    </div>
                    <div className="hidden sm:flex flex-col text-left">
                      <span className="text-xs font-bold text-white leading-none">
                        {user?.full_name || user?.username || 'Student'}
                      </span>
                      <span className="text-[10px] text-cyan-400 capitalize leading-tight mt-0.5">
                        {user?.subscription_plan || 'free'} plan
                      </span>
                    </div>
                  </div>
                  
                  <button
                    onClick={handleSignOut}
                    title="Sign Out"
                    className="flex items-center space-x-1.5 px-3 py-2 rounded-xl text-gray-400 hover:text-red-300 hover:bg-red-950/20 border border-transparent hover:border-red-900/30 transition-all duration-200 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="text-xs font-semibold hidden md:inline">Sign Out</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-2 ml-2 pl-3 border-l border-slate-700">
                  <Link
                    to="/signin"
                    className="px-4 py-2 rounded-xl text-sm font-semibold text-gray-300 hover:text-white hover:bg-white/5 transition-all"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/signup"
                    className="px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/20 hover:shadow-cyan-500/40 transition-all"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </nav>
          </div>
        </div>
      </header>
      
      {/* Main Content */}
      <main className="flex-1 relative">
        <Outlet />
      </main>
      
      {/* Footer */}
      <footer className="bg-slate-900/50 backdrop-blur-2xl border-t border-cyan-500/20 mt-12 shadow-lg shadow-cyan-500/5">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between text-sm gap-4">
            <div className="flex items-center space-x-2 text-gray-400">
              <Zap className="w-4 h-4 text-cyan-400 animate-pulse" />
              <p>
                Quantum Mechanics-to-Circuit Learning Platform • Powered by{' '}
                <span className="text-cyan-400 font-bold">Qiskit Aer</span>
              </p>
            </div>
            <div className="flex items-center space-x-3 text-gray-400 text-xs">
              <span className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded-full text-cyan-400 font-semibold">
                100 Problems
              </span>
              <span className="px-3 py-1 bg-purple-500/10 border border-purple-500/30 rounded-full text-purple-400 font-semibold">
                Real Simulation
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
