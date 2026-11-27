import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, BookOpen, Atom, Zap, User, LogOut } from 'lucide-react';
import QuantumLabBackground from '../background/QuantumLabBackground';
import { useState, useEffect } from 'react';

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userName, setUserName] = useState('');
  
  useEffect(() => {
    const auth = localStorage.getItem('is_authenticated') === 'true';
    const name = localStorage.getItem('user_name') || '';
    setIsAuthenticated(auth);
    setUserName(name);
  }, [location]);
  
  const handleSignOut = () => {
    localStorage.removeItem('is_authenticated');
    localStorage.removeItem('user_email');
    localStorage.removeItem('user_name');
    localStorage.removeItem('subscription_plan'); // Clear subscription too
    setIsAuthenticated(false);
    navigate('/signin');
  };
  
  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };
  
  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Advanced Quantum Lab Background */}
      <QuantumLabBackground />
      
      {/* Header */}
      <header className="bg-slate-900/50 backdrop-blur-2xl border-b border-cyan-500/20 sticky top-0 z-50 shadow-lg shadow-cyan-500/5">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/dashboard" className="flex items-center space-x-3 group">
              <div className="bg-gradient-to-br from-cyan-500 to-purple-600 p-3 rounded-xl shadow-lg shadow-cyan-500/50 group-hover:shadow-cyan-500/80 transition-all duration-300 group-hover:scale-110 transform">
                <Atom className="w-7 h-7 text-white animate-spin-slow" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent animate-fade-in-up">
                  Quantum Learning
                </h1>
                <div className="flex items-center space-x-1 text-xs text-gray-400">
                  <Zap className="w-3 h-3 text-cyan-400" />
                  <p className="animate-fade-in-up">Mechanics to Circuits</p>
                </div>
              </div>
            </Link>
            
            <nav className="flex items-center space-x-4">
              <Link
                to="/dashboard"
                className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl transition-all duration-300 transform hover:scale-105 ${
                  isActive('/dashboard')
                    ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border-2 border-cyan-500/50 text-white shadow-lg shadow-cyan-500/20'
                    : 'text-gray-300 hover:text-white hover:bg-white/5 border-2 border-transparent'
                }`}
              >
                <Home className="w-4 h-4" />
                <span className="font-semibold">Dashboard</span>
              </Link>
              
              <Link
                to="/problems"
                className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl transition-all duration-300 transform hover:scale-105 ${
                  isActive('/problems')
                    ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border-2 border-cyan-500/50 text-white shadow-lg shadow-cyan-500/20'
                    : 'text-gray-300 hover:text-white hover:bg-white/5 border-2 border-transparent'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span className="font-semibold">Problems</span>
              </Link>

              {/* Auth Section */}
              {isAuthenticated ? (
                <div className="flex items-center space-x-3 ml-4 pl-4 border-l border-gray-700">
                  <div className="flex items-center space-x-2 text-gray-300">
                    <User className="w-4 h-4 text-cyan-400" />
                    <span className="text-sm font-semibold">{userName || 'User'}</span>
                  </div>
                  
                  <button
                    onClick={handleSignOut}
                    className="flex items-center space-x-2 px-4 py-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/5 border-2 border-transparent transition-all duration-300"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="text-sm font-semibold">Sign Out</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-2 ml-4 pl-4 border-l border-gray-700">
                  <Link
                    to="/signin"
                    className="flex items-center space-x-2 px-4 py-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/5 border-2 border-transparent transition-all duration-300"
                  >
                    <User className="w-4 h-4" />
                    <span className="text-sm font-semibold">Sign In</span>
                  </Link>
                  <Link
                    to="/signup"
                    className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border-2 border-cyan-500/50 text-white hover:border-cyan-500 transition-all duration-300 transform hover:scale-105"
                  >
                    <Zap className="w-4 h-4" />
                    <span className="text-sm font-semibold">Sign Up</span>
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
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-2 text-gray-400">
              <Zap className="w-4 h-4 text-cyan-400 animate-pulse" />
              <p>
                Quantum Mechanics-to-Circuit Learning Platform • Powered by{' '}
                <span className="text-cyan-400 font-bold">Qiskit Aer</span>
              </p>
            </div>
            <div className="flex items-center space-x-3 text-gray-400">
              <span className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded-full text-cyan-400 font-semibold">
                100 Problems
              </span>
              <span className="px-3 py-1 bg-purple-500/10 border border-purple-500/30 rounded-full text-purple-400 font-semibold">
                Real Quantum
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
