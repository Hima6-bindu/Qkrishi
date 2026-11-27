import { Link } from 'react-router-dom';
import { BookOpen, Zap, TrendingUp, Award, Sparkles, Cpu, Binary } from 'lucide-react';
import BlochSphereHero from '../components/visualization/BlochSphereHero';

export default function Dashboard() {
  return (
    <div className="container mx-auto px-4 py-6 relative">
      {/* Hero Section with 3D Bloch Sphere */}
      <div className="mb-10">
        <div className="flex flex-col items-center">
          <BlochSphereHero />
          
          <div className="text-center -mt-12 animate-fade-in-up" style={{animationDelay: '0.6s'}}>
            <h1 className="text-5xl font-black mb-4 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-500 bg-clip-text text-transparent leading-tight">
              Master Quantum Mechanics
              <br />
              <span className="text-3xl">Through Circuits</span>
            </h1>
            
            <p className="text-lg text-gray-300 max-w-2xl mx-auto mb-6">
              Transform quantum physics problems into executable quantum circuits.
              <br />
              <span className="text-cyan-400 font-semibold">Learn through 100 hands-on problems with real Qiskit simulation.</span>
            </p>
            
            <div className="flex items-center justify-center space-x-4">
              <Link to="/problems" className="btn-primary text-lg px-8 py-3 inline-flex items-center space-x-2 shadow-2xl shadow-cyan-500/30 hover:shadow-cyan-500/50">
                <Sparkles className="w-5 h-5" />
                <span>Explore Problems</span>
                <Zap className="w-5 h-5 animate-pulse" />
              </Link>
              
              <Link to="/problems/E01" className="btn-secondary text-lg px-8 py-3 inline-flex items-center space-x-2 shadow-2xl shadow-purple-500/30 hover:shadow-purple-500/50">
                <Binary className="w-5 h-5" />
                <span>Try Demo</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
      
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-10">
        {[
          { value: '100', label: 'Total Problems', color: 'from-cyan-500 to-blue-500', delay: '0s' },
          { value: '10', label: 'Topic Families', color: 'from-blue-500 to-purple-500', delay: '0.1s' },
          { value: 'Real', label: 'Qiskit Simulation', color: 'from-purple-500 to-pink-500', delay: '0.2s' },
          { value: '∞', label: 'Learning Potential', color: 'from-pink-500 to-red-500', delay: '0.3s' },
        ].map((stat, idx) => (
          <div 
            key={idx} 
            className="card p-6 text-center group animate-fade-in-up"
            style={{animationDelay: stat.delay}}
          >
            <div className={`text-5xl font-black mb-2 bg-gradient-to-r ${stat.color} bg-clip-text text-transparent group-hover:scale-110 transition-transform duration-300`}>
              {stat.value}
            </div>
            <div className="text-gray-400 font-semibold text-sm">{stat.label}</div>
          </div>
        ))}
      </div>
      
      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {[
          {
            icon: BookOpen,
            title: 'Progressive Learning',
            description: 'Work through problems with guided hints, analytical derivations, and step-by-step solutions.',
            color: 'from-cyan-500 to-blue-500',
            delay: '0s'
          },
          {
            icon: Zap,
            title: 'Real Quantum Simulation',
            description: 'Execute your circuits on actual Qiskit Aer simulators and compare results with theory.',
            color: 'from-purple-500 to-pink-500',
            delay: '0.1s'
          },
          {
            icon: Award,
            title: 'Instant Verification',
            description: 'Get immediate feedback on your circuit implementations with analytical comparisons.',
            color: 'from-blue-500 to-cyan-500',
            delay: '0.2s'
          },
        ].map((feature, idx) => (
          <div 
            key={idx} 
            className="card-glass p-6 group animate-fade-in-up"
            style={{animationDelay: feature.delay}}
          >
            <div className={`bg-gradient-to-br ${feature.color} w-14 h-14 rounded-2xl flex items-center justify-center mb-4 shadow-2xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-300`}>
              <feature.icon className="w-7 h-7 text-white" />
            </div>
            <h3 className="text-xl font-bold mb-2 text-white group-hover:text-cyan-400 transition-colors">{feature.title}</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              {feature.description}
            </p>
          </div>
        ))}
      </div>
      
      {/* Topic Families */}
      <div className="mb-10">
        <h2 className="text-3xl font-bold mb-6 text-center bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
          Problem Categories
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { code: 'A', name: 'Qubit States & Gates', count: 12, color: 'from-blue-500 to-cyan-500' },
            { code: 'B', name: 'Superposition & Entanglement', count: 12, color: 'from-cyan-500 to-teal-500' },
            { code: 'C', name: 'Spin-1/2 Dynamics', count: 10, color: 'from-teal-500 to-green-500' },
            { code: 'D', name: 'Two-Level Systems', count: 12, color: 'from-green-500 to-lime-500' },
            { code: 'E', name: 'Lattice Models', count: 12, color: 'from-lime-500 to-yellow-500' },
            { code: 'F', name: 'Harmonic Oscillator', count: 8, color: 'from-yellow-500 to-orange-500' },
            { code: 'G', name: 'Tunnelling', count: 8, color: 'from-orange-500 to-red-500' },
            { code: 'H', name: 'Multi-Qubit Systems', count: 8, color: 'from-red-500 to-pink-500' },
            { code: 'I', name: 'Quantum Walks', count: 8, color: 'from-pink-500 to-purple-500' },
            { code: 'J', name: 'Advanced Topics', count: 10, color: 'from-purple-500 to-violet-500' },
          ].map((category, idx) => (
            <Link
              key={category.code}
              to={`/problems?category=${category.code}`}
              className="card p-4 group cursor-pointer animate-fade-in-up"
              style={{animationDelay: `${idx * 0.05}s`}}
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${category.color} flex items-center justify-center mb-3 group-hover:scale-125 group-hover:rotate-12 transition-all duration-300 shadow-lg`}>
                <span className="text-white font-black text-xl">{category.code}</span>
              </div>
              <h4 className="font-bold mb-1 group-hover:text-cyan-400 transition-colors text-sm">
                {category.name}
              </h4>
              <p className="text-xs text-gray-400 font-semibold">{category.count} problems</p>
            </Link>
          ))}
        </div>
      </div>
      
      {/* CTA */}
      <div className="card-glass p-10 text-center relative overflow-hidden animate-scale-in">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-purple-500/10 to-pink-500/10 animate-pulse-glow"></div>
        <div className="relative z-10">
          <Sparkles className="w-12 h-12 mx-auto mb-4 text-cyan-400 animate-pulse" />
          <h2 className="text-3xl font-bold mb-3 bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            Ready to Begin Your Journey?
          </h2>
          <p className="text-gray-300 mb-6 max-w-2xl mx-auto text-base">
            Start with beginner-friendly problems or dive into advanced quantum mechanics.
            Every problem includes guided hints, analytical solutions, and real quantum simulation.
          </p>
          <Link to="/problems" className="btn-primary text-lg px-10 py-4 inline-flex items-center space-x-3">
            <TrendingUp className="w-5 h-5" />
            <span>Browse All 100 Problems</span>
            <Zap className="w-5 h-5 animate-pulse" />
          </Link>
        </div>
      </div>
    </div>
  );
}
