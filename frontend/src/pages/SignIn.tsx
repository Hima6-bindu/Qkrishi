import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Mail, 
  Lock, 
  Atom, 
  Sparkles, 
  ArrowRight, 
  Eye, 
  EyeOff, 
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

// Authentication Cockpit (Centered)
export default function SignIn() {
  const navigate = useNavigate();
  const { signIn, demoSignIn, isAuthenticated } = useAuth();
  
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForgotNotice, setShowForgotNotice] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Load remembered identifier if saved
  useEffect(() => {
    const saved = localStorage.getItem('qkrishi_remembered_identifier');
    if (saved) {
      setIdentifier(saved);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!identifier.trim()) {
      setError('Please enter your email address or username.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);

    try {
      await signIn(identifier, password);
      if (rememberMe) {
        localStorage.setItem('qkrishi_remembered_identifier', identifier.trim());
      } else {
        localStorage.removeItem('qkrishi_remembered_identifier');
      }
      navigate('/dashboard');
    } catch (err: any) {
      if (err.response?.status === 401) {
        setError('Invalid email/username or password. Please check your credentials.');
      } else if (err.response?.data?.detail) {
        setError(err.response.data.detail);
      } else {
        setError('Unable to connect to the authentication service. Please ensure the backend is running.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setDemoLoading(true);
    try {
      await demoSignIn();
      navigate('/dashboard');
    } catch (err: any) {
      setError('Demo login failed. Please try signing up a new account.');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 lg:p-8 relative overflow-hidden bg-black text-gray-100">
      {/* Background Quantum Waves & Ambient Glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-black pointer-events-none" />
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none animate-pulse-glow" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none animate-pulse-glow" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />

      {/* Grid Pattern Overlay */}
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, #00d4ff 1px, transparent 0)',
          backgroundSize: '40px 40px'
        }}
      />

      {/* Main Container */}
      <div className="relative w-full max-w-lg z-10 mx-auto">
        <div className="p-6 sm:p-8 lg:p-10 rounded-3xl bg-slate-900/70 border border-cyan-500/20 backdrop-blur-2xl shadow-2xl shadow-black/80">
            
            {/* Logo & Platform Title */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center shadow-lg shadow-cyan-500/30">
                  <Atom className="w-6 h-6 text-white animate-spin-slow" />
                </div>
                <div>
                  <h2 className="text-xl font-bold tracking-tight text-white flex items-center space-x-1.5">
                    <span>Qkrishi</span>
                    <span className="text-xs font-normal text-cyan-400 px-2 py-0.5 rounded-md bg-cyan-950/80 border border-cyan-800/50">Hub</span>
                  </h2>
                  <p className="text-xs text-gray-400">Quantum Learning Platform</p>
                </div>
              </div>

              {/* Tab Switcher */}
              <div className="flex items-center bg-black/40 p-1 rounded-xl border border-slate-800">
                <span className="px-3 py-1.5 text-xs font-bold rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-sm">
                  Sign In
                </span>
                <Link
                  to="/signup"
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg text-gray-400 hover:text-white transition-colors"
                >
                  Register
                </Link>
              </div>
            </div>

            {/* Quick Demo Login Option */}
            <div className="mb-6">
              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={demoLoading || loading}
                className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-cyan-500/15 via-purple-500/15 to-pink-500/15 hover:from-cyan-500/25 hover:via-purple-500/25 hover:to-pink-500/25 border border-cyan-500/40 text-cyan-300 font-semibold text-sm flex items-center justify-center space-x-2.5 transition-all duration-300 group shadow-lg shadow-cyan-500/10 cursor-pointer"
              >
                {demoLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                    <span>Signing in as Demo User...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-cyan-400 group-hover:rotate-12 transition-transform" />
                    <span>Instant 1-Click Demo Login</span>
                    <ArrowRight className="w-4 h-4 text-cyan-400 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
              <p className="text-center text-[11px] text-gray-500 mt-1.5">
                Pre-configured student account with instant access to all problems
              </p>
            </div>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-800"></div>
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="px-3 bg-slate-900 text-gray-500 uppercase tracking-widest font-mono">
                  Or sign in with credentials
                </span>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-5 p-4 rounded-xl bg-red-950/40 border border-red-500/40 text-red-300 text-sm flex items-start space-x-3 animate-fade-in-up">
                <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <div className="flex-1 text-xs leading-relaxed">{error}</div>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email / Username Field */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                  Email Address or Username
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <Mail className="w-4 h-4 text-cyan-400" />
                  </div>
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="student@qkrishi.com or username"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-black/50 border border-slate-800 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 text-sm text-white placeholder-gray-500 transition-all outline-none"
                    required
                  />
                </div>
              </div>

              {/* Password Field with Show/Hide */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowForgotNotice(!showForgotNotice)}
                    className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <Lock className="w-4 h-4 text-purple-400" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-11 py-3 rounded-xl bg-black/50 border border-slate-800 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 text-sm text-white placeholder-gray-500 transition-all outline-none"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-cyan-300 transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Helpful password recovery popup */}
                {showForgotNotice && (
                  <div className="mt-2 p-3 rounded-xl bg-cyan-950/40 border border-cyan-800/50 text-xs text-cyan-200 animate-fade-in-up">
                    For local and demo environments, you can log in instantly via <strong>Instant Demo Login</strong> above, or create a new account using the <strong>Register</strong> tab.
                  </div>
                )}
              </div>

              {/* Remember Me */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center space-x-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-cyan-500 focus:ring-cyan-500 focus:ring-offset-0 cursor-pointer"
                  />
                  <span className="text-xs text-gray-400">Remember my credentials</span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading || demoLoading}
                className="w-full mt-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-sm tracking-wide flex items-center justify-center space-x-2 shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Verifying Credentials...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In to Quantum Workspace</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Registration link */}
            <div className="mt-6 text-center text-xs text-gray-400">
              New to Qkrishi?{' '}
              <Link
                to="/signup"
                className="font-bold text-cyan-400 hover:text-cyan-300 transition-colors inline-flex items-center space-x-1"
              >
                <span>Create an account</span>
                <Sparkles className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Quick Demo Credentials Footer */}
            <div className="mt-6 pt-5 border-t border-slate-800 text-center">
              <span className="text-[11px] text-gray-500 font-mono">
                Demo Account: <span className="text-cyan-400">demo@qkrishi.com</span> / <span className="text-purple-400">password123</span>
              </span>
            </div>

          </div>
        </div>
      </div>
  );
}
