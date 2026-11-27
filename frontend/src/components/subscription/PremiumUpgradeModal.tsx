import { X, Crown, Check, Zap, Lock, Unlock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface PremiumUpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PremiumUpgradeModal({ isOpen, onClose }: PremiumUpgradeModalProps) {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleUpgrade = () => {
    // Redirect to billing page
    navigate('/billing');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl border-2 border-cyan-500/30 shadow-2xl shadow-cyan-500/20 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-purple-500/5 to-pink-500/5 animate-pulse-glow"></div>
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors z-10"
        >
          <X className="w-6 h-6 text-gray-300" />
        </button>

        <div className="relative p-12">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl mb-6 shadow-2xl shadow-yellow-500/50 animate-pulse">
              <Crown className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-5xl font-black mb-4 bg-gradient-to-r from-yellow-400 via-orange-400 to-pink-400 bg-clip-text text-transparent">
              Upgrade to Premium
            </h2>
            <p className="text-xl text-gray-300">
              Unlock all problem solutions and accelerate your quantum learning journey
            </p>
          </div>

          {/* Pricing */}
          <div className="card-glass p-10 mb-10 relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-gradient-to-br from-yellow-400 to-orange-500 px-6 py-2 rounded-bl-3xl">
              <span className="text-black font-black text-sm">BEST VALUE</span>
            </div>
            
            <div className="text-center mb-8">
              <div className="flex items-baseline justify-center mb-3">
                <span className="text-6xl font-black text-white">$50</span>
                <span className="text-2xl text-gray-400 ml-3">/month</span>
              </div>
              <p className="text-cyan-400 font-semibold">One-time payment for lifetime access</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-8">
              {/* Free Plan */}
              <div className="p-6 bg-white/5 rounded-2xl border border-gray-700">
                <div className="flex items-center space-x-2 mb-4">
                  <Lock className="w-5 h-5 text-gray-400" />
                  <h3 className="font-bold text-gray-400">Free Plan</h3>
                </div>
                <ul className="space-y-3 text-sm">
                  {[
                    'Access to all 100 problems',
                    'Problem statements',
                    'Hints and guidance',
                    'Circuit editor & simulator',
                    'Verification system'
                  ].map((feature, idx) => (
                    <li key={idx} className="flex items-start space-x-2 text-gray-400">
                      <Check className="w-4 h-4 mt-0.5 text-gray-500 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                  <li className="flex items-start space-x-2 text-red-400 font-semibold">
                    <X className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>Solutions LOCKED 🔒</span>
                  </li>
                </ul>
              </div>

              {/* Premium Plan */}
              <div className="p-6 bg-gradient-to-br from-yellow-500/10 to-orange-500/10 rounded-2xl border-2 border-yellow-500/50 shadow-xl shadow-yellow-500/20">
                <div className="flex items-center space-x-2 mb-4">
                  <Unlock className="w-5 h-5 text-yellow-400" />
                  <h3 className="font-bold text-yellow-400">Premium Plan</h3>
                </div>
                <ul className="space-y-3 text-sm">
                  {[
                    'Everything in Free Plan',
                    '🔓 ALL Solutions Unlocked',
                    '📖 Step-by-step explanations',
                    '💡 Circuit implementation details',
                    '🎓 Advanced learning resources',
                    '⚡ Priority support'
                  ].map((feature, idx) => (
                    <li key={idx} className="flex items-start space-x-2 text-white">
                      <Check className="w-4 h-4 mt-0.5 text-green-400 flex-shrink-0" />
                      <span className="font-semibold">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* CTA Button */}
            <button
              onClick={handleUpgrade}
              className="w-full py-5 bg-gradient-to-r from-yellow-400 via-orange-500 to-pink-500 hover:from-yellow-500 hover:via-orange-600 hover:to-pink-600 text-black font-black text-xl rounded-2xl shadow-2xl shadow-yellow-500/50 hover:shadow-yellow-500/70 transition-all transform hover:scale-105 flex items-center justify-center space-x-3"
            >
              <Crown className="w-6 h-6" />
              <span>Upgrade to Premium Now</span>
              <Zap className="w-6 h-6 animate-pulse" />
            </button>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-3 gap-4 text-center">
            {[
              { icon: '🔓', label: '100 Solutions' },
              { icon: '📚', label: 'Full Explanations' },
              { icon: '⚡', label: 'Instant Access' }
            ].map((item, idx) => (
              <div key={idx} className="p-4 bg-white/5 rounded-xl">
                <div className="text-3xl mb-2">{item.icon}</div>
                <div className="text-sm font-semibold text-gray-300">{item.label}</div>
              </div>
            ))}
          </div>

          {/* Note */}
          <p className="text-center text-sm text-gray-500 mt-8">
            💳 Secure payment • 🔒 Cancel anytime • ✅ 30-day money-back guarantee
          </p>
        </div>
      </div>
    </div>
  );
}
