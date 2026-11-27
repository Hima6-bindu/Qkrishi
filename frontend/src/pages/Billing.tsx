import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Lock, Check, ArrowLeft, Shield, Zap, Crown } from 'lucide-react';
import { useSubscription } from '../contexts/SubscriptionContext';
import { authApi } from '../services/api';

export default function Billing() {
  const navigate = useNavigate();
  const { upgradeToPremium } = useSubscription();
  
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | 'netbanking'>('card');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    cardNumber: '',
    cardName: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: '',
    // UPI
    upiId: '',
    // Net Banking
    bankName: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const userEmail = localStorage.getItem('user_email');
      if (!userEmail) {
        alert('Please sign in first');
        navigate('/signin');
        return;
      }

      // Prepare payment data
      const paymentData: any = {
        payment_method: paymentMethod,
      };

      if (paymentMethod === 'card') {
        paymentData.card_number = formData.cardNumber;
        paymentData.card_expiry = `${formData.expiryMonth}/${formData.expiryYear}`;
        paymentData.card_cvv = formData.cvv;
      } else if (paymentMethod === 'upi') {
        paymentData.upi_id = formData.upiId;
      } else if (paymentMethod === 'netbanking') {
        paymentData.bank_name = formData.bankName;
      }

      // Call REAL backend API to process payment and upgrade
      await authApi.upgradeToPremium(userEmail, paymentData);
      
      // Update localStorage
      localStorage.setItem('subscription_plan', 'premium');
      
      // Reload subscription context
      upgradeToPremium();
      
      // Show success
      alert('🎉 Payment Successful!\n\nYou are now a Premium member!\nAll solutions are now unlocked!');
      
      // Redirect to problems
      navigate('/problems');
    } catch (error: any) {
      if (error.response?.data?.detail) {
        alert(`Payment failed: ${error.response.data.detail}`);
      } else {
        alert('Payment failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-black to-slate-900 py-12 px-4">
      <div className="container mx-auto max-w-6xl">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center space-x-2 text-gray-400 hover:text-white mb-8 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back</span>
        </button>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Side - Order Summary */}
          <div className="lg:col-span-1">
            <div className="card-glass p-8 sticky top-8">
              <h2 className="text-2xl font-black mb-6 bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
                Order Summary
              </h2>

              {/* Plan Details */}
              <div className="mb-6 p-6 bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border-2 border-yellow-500/50 rounded-2xl">
                <div className="flex items-center space-x-3 mb-4">
                  <Crown className="w-8 h-8 text-yellow-400" />
                  <div>
                    <h3 className="text-xl font-bold text-white">Premium Plan</h3>
                    <p className="text-sm text-gray-400">Monthly Subscription</p>
                  </div>
                </div>

                <div className="space-y-3 mb-4">
                  {[
                    '100 Problem Solutions',
                    'Step-by-step Explanations',
                    'Circuit Implementation Details',
                    'Advanced Learning Resources',
                    'Priority Support'
                  ].map((feature, idx) => (
                    <div key={idx} className="flex items-center space-x-2 text-sm text-gray-300">
                      <Check className="w-4 h-4 text-green-400 flex-shrink-0" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-gray-300">
                  <span>Subscription (Monthly)</span>
                  <span className="font-bold">$50.00</span>
                </div>
                <div className="flex justify-between text-gray-300">
                  <span>Tax (0%)</span>
                  <span className="font-bold">$0.00</span>
                </div>
                <div className="border-t border-gray-700 pt-3"></div>
                <div className="flex justify-between text-white text-xl font-black">
                  <span>Total</span>
                  <span className="text-cyan-400">$50.00</span>
                </div>
                <p className="text-xs text-gray-500 text-center mt-2">
                  Billed monthly • Cancel anytime
                </p>
              </div>

              {/* Security Badge */}
              <div className="flex items-center justify-center space-x-2 text-sm text-gray-400">
                <Shield className="w-4 h-4 text-green-400" />
                <span>Secure 256-bit SSL encryption</span>
              </div>
            </div>
          </div>

          {/* Right Side - Payment Form */}
          <div className="lg:col-span-2">
            <div className="card-glass p-8">
              <h2 className="text-3xl font-black mb-2 text-white">Complete Your Purchase</h2>
              <p className="text-gray-400 mb-8">Choose your payment method and enter details</p>

              <form onSubmit={handleSubmit}>
                {/* Payment Method Tabs */}
                <div className="flex space-x-2 mb-8">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`flex-1 py-3 px-4 rounded-xl font-bold transition-all ${
                      paymentMethod === 'card'
                        ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border-2 border-cyan-500/50 text-white'
                        : 'bg-white/5 text-gray-400 hover:bg-white/10'
                    }`}
                  >
                    <CreditCard className="w-5 h-5 mx-auto mb-1" />
                    Card
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('upi')}
                    className={`flex-1 py-3 px-4 rounded-xl font-bold transition-all ${
                      paymentMethod === 'upi'
                        ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border-2 border-cyan-500/50 text-white'
                        : 'bg-white/5 text-gray-400 hover:bg-white/10'
                    }`}
                  >
                    <Zap className="w-5 h-5 mx-auto mb-1" />
                    UPI
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('netbanking')}
                    className={`flex-1 py-3 px-4 rounded-xl font-bold transition-all ${
                      paymentMethod === 'netbanking'
                        ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border-2 border-cyan-500/50 text-white'
                        : 'bg-white/5 text-gray-400 hover:bg-white/10'
                    }`}
                  >
                    🏦
                    <div className="text-xs mt-1">Net Banking</div>
                  </button>
                </div>

                {/* Card Payment Form */}
                {paymentMethod === 'card' && (
                  <div className="space-y-6">
                    {/* Card Number */}
                    <div>
                      <label className="block text-sm font-bold mb-2 text-gray-300">
                        Card Number
                      </label>
                      <div className="relative">
                        <CreditCard className="absolute left-4 top-1/2 transform -translate-y-1/2 text-cyan-400 w-5 h-5" />
                        <input
                          type="text"
                          name="cardNumber"
                          value={formData.cardNumber}
                          onChange={handleChange}
                          placeholder="1234 5678 9012 3456"
                          maxLength={19}
                          className="input-field pl-12"
                          required
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Enter your 16-digit card number
                      </p>
                    </div>

                    {/* Cardholder Name */}
                    <div>
                      <label className="block text-sm font-bold mb-2 text-gray-300">
                        Cardholder Name
                      </label>
                      <input
                        type="text"
                        name="cardName"
                        value={formData.cardName}
                        onChange={handleChange}
                        placeholder="John Doe"
                        className="input-field"
                        required
                      />
                    </div>

                    {/* Expiry & CVV */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold mb-2 text-gray-300">
                          Expiry Date
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            name="expiryMonth"
                            value={formData.expiryMonth}
                            onChange={handleChange}
                            placeholder="MM"
                            maxLength={2}
                            className="input-field"
                            required
                          />
                          <input
                            type="text"
                            name="expiryYear"
                            value={formData.expiryYear}
                            onChange={handleChange}
                            placeholder="YY"
                            maxLength={2}
                            className="input-field"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-bold mb-2 text-gray-300">
                          CVV
                        </label>
                        <div className="relative">
                          <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-purple-400 w-5 h-5" />
                          <input
                            type="text"
                            name="cvv"
                            value={formData.cvv}
                            onChange={handleChange}
                            placeholder="123"
                            maxLength={3}
                            className="input-field pl-12"
                            required
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* UPI Payment Form */}
                {paymentMethod === 'upi' && (
                  <div>
                    <label className="block text-sm font-bold mb-2 text-gray-300">
                      UPI ID
                    </label>
                    <div className="relative">
                      <Zap className="absolute left-4 top-1/2 transform -translate-y-1/2 text-cyan-400 w-5 h-5" />
                      <input
                        type="text"
                        name="upiId"
                        value={formData.upiId}
                        onChange={handleChange}
                        placeholder="yourname@upi"
                        className="input-field pl-12"
                        required
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      Enter your UPI ID (e.g., username@paytm, username@phonepe)
                    </p>
                  </div>
                )}

                {/* Net Banking Form */}
                {paymentMethod === 'netbanking' && (
                  <div>
                    <label className="block text-sm font-bold mb-2 text-gray-300">
                      Select Your Bank
                    </label>
                    <select
                      name="bankName"
                      value={formData.bankName}
                      onChange={handleChange}
                      className="input-field"
                      required
                    >
                      <option value="">Choose your bank</option>
                      <option value="sbi">State Bank of India</option>
                      <option value="hdfc">HDFC Bank</option>
                      <option value="icici">ICICI Bank</option>
                      <option value="axis">Axis Bank</option>
                      <option value="kotak">Kotak Mahindra Bank</option>
                      <option value="pnb">Punjab National Bank</option>
                      <option value="other">Other Banks</option>
                    </select>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full text-xl py-5 mt-8 inline-flex items-center justify-center space-x-3"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin w-6 h-6 border-2 border-white border-t-transparent rounded-full"></div>
                      <span>Processing Payment...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-6 h-6" />
                      <span>Pay $50.00 Securely</span>
                      <Crown className="w-6 h-6 animate-pulse" />
                    </>
                  )}
                </button>

                {/* Security Note */}
                <div className="mt-6 p-4 bg-green-500/10 border border-green-500/30 rounded-xl">
                  <div className="flex items-start space-x-3">
                    <Shield className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-gray-300">
                      <p className="font-bold text-green-400 mb-1">Secure Payment</p>
                      <p>Your payment information is encrypted and secure. We never store your card details.</p>
                    </div>
                  </div>
                </div>

                {/* Terms */}
                <p className="text-xs text-gray-500 text-center mt-6">
                  By completing this purchase, you agree to our{' '}
                  <a href="/terms" className="text-cyan-400 hover:text-cyan-300">Terms of Service</a>
                  {' '}and{' '}
                  <a href="/privacy" className="text-cyan-400 hover:text-cyan-300">Privacy Policy</a>.
                  Subscription auto-renews monthly. Cancel anytime.
                </p>
              </form>
            </div>

            {/* Payment Methods Accepted */}
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-500 mb-3">We accept</p>
              <div className="flex items-center justify-center space-x-4 text-gray-400">
                <span className="text-2xl">💳</span>
                <span className="text-2xl">🏦</span>
                <span className="text-2xl">📱</span>
                <span className="font-bold text-sm">Visa • Mastercard • RuPay • UPI</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
