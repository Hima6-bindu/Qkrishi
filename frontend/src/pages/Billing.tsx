import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  CreditCard, 
  Lock, 
  Check, 
  ArrowLeft, 
  Shield, 
  Zap, 
  Crown, 
  Copy, 
  CheckCheck, 
  QrCode, 
  Building2, 
  Printer, 
  FileText, 
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { useSubscription } from '../contexts/SubscriptionContext';
import { useAuth } from '../contexts/AuthContext';
import { subscriptionApi } from '../services/api';

export default function Billing() {
  const navigate = useNavigate();
  const { upgradeToPremium } = useSubscription();
  const { user, updateUserPlan } = useAuth();
  
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | 'netbanking'>('card');
  const [loading, setLoading] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<any | null>(null);

  // Dynamic Merchant account info from backend
  const [merchantConfig, setMerchantConfig] = useState({
    business_name: 'Qkrishi Quantum Technologies Ltd',
    account_holder: 'Qkrishi Technologies Private Limited',
    amount: 50.00,
    currency: 'USD',
    upi: {
      upi_id: 'qkrishi.payments@icici',
      merchant_name: 'Qkrishi Technologies Private Limited',
      qr_payload: 'upi://pay?pa=qkrishi.payments@icici&pn=Qkrishi%20Technologies&am=50.00&cu=USD'
    },
    bank: {
      bank_name: 'HDFC Bank Ltd',
      account_number: '50200087654321',
      account_holder: 'Qkrishi Technologies Private Limited',
      ifsc: 'HDFC0001234',
      swift: 'HDFCINBB123'
    }
  });

  const [formData, setFormData] = useState({
    cardNumber: '',
    cardName: '',
    expiry: '',
    cvv: '',
    upiId: '',
    upiUtr: '',
    bankName: '',
    bankReference: ''
  });

  useEffect(() => {
    // Fetch live merchant receiving account configuration
    subscriptionApi.getMerchantConfig()
      .then((data) => {
        if (data) {
          setMerchantConfig(data);
        }
      })
      .catch(() => {
        // Fallback to default
      });
  }, []);

  const copyToClipboard = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 16) value = value.slice(0, 16);
    // Format as 4-4-4-4
    const formatted = value.match(/.{1,4}/g)?.join(' ') || value;
    setFormData({ ...formData, cardNumber: formatted });
    if (error) setError(null);
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 4) value = value.slice(0, 4);
    if (value.length >= 3) {
      value = `${value.slice(0, 2)}/${value.slice(2)}`;
    }
    setFormData({ ...formData, expiry: value });
    if (error) setError(null);
  };

  const getCardType = (number: string) => {
    const clean = number.replace(/\s/g, '');
    if (/^4/.test(clean)) return 'VISA';
    if (/^5[1-5]/.test(clean)) return 'MASTERCARD';
    if (/^3[47]/.test(clean)) return 'AMEX';
    if (/^(60|65|81|82)/.test(clean)) return 'RUPAY';
    return 'CARD';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const userEmail = user?.email || localStorage.getItem('user_email');
      if (!userEmail) {
        setError('Please sign in to complete payment.');
        setLoading(false);
        navigate('/signin');
        return;
      }

      // Validation
      if (paymentMethod === 'card') {
        const cleanCard = formData.cardNumber.replace(/\s/g, '');
        if (cleanCard.length < 13) {
          setError('Please enter a valid card number (13-16 digits).');
          setLoading(false);
          return;
        }
        if (!formData.cardName.trim()) {
          setError('Please enter the cardholder name.');
          setLoading(false);
          return;
        }
        if (!formData.expiry || formData.expiry.length < 5) {
          setError('Please enter card expiry in MM/YY format.');
          setLoading(false);
          return;
        }
        if (!formData.cvv || formData.cvv.length < 3) {
          setError('Please enter a valid 3 or 4-digit CVV.');
          setLoading(false);
          return;
        }
      } else if (paymentMethod === 'upi') {
        if (!formData.upiId.trim() && !formData.upiUtr.trim()) {
          setError('Please provide your UPI ID or transaction UTR reference number.');
          setLoading(false);
          return;
        }
      } else if (paymentMethod === 'netbanking') {
        if (!formData.bankReference.trim()) {
          setError('Please enter your Bank transfer reference / UTR number.');
          setLoading(false);
          return;
        }
      }

      // Prepare request payload
      const payload: any = {
        user_email: userEmail,
        payment_method: paymentMethod,
        amount: merchantConfig.amount,
        currency: merchantConfig.currency,
      };

      if (paymentMethod === 'card') {
        payload.card_number = formData.cardNumber.replace(/\s/g, '');
        payload.card_name = formData.cardName.trim();
        payload.card_expiry = formData.expiry;
        payload.card_cvv = formData.cvv;
      } else if (paymentMethod === 'upi') {
        payload.upi_id = formData.upiId.trim();
        payload.upi_utr_ref = formData.upiUtr.trim();
      } else if (paymentMethod === 'netbanking') {
        payload.bank_name = formData.bankName || merchantConfig.bank.bank_name;
        payload.bank_reference = formData.bankReference.trim();
      }

      // Process payment and record transaction
      const response = await subscriptionApi.processPayment(payload);

      // Update local storage and context
      localStorage.setItem('subscription_plan', 'premium');
      upgradeToPremium();
      updateUserPlan('premium');

      // Set receipt data to display confirmation screen
      setReceipt(response);

    } catch (err: any) {
      if (err.response?.data?.detail) {
        setError(err.response.data.detail);
      } else {
        setError('Payment processing encountered an error. Please verify details and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-black text-gray-100 py-10 px-4 relative overflow-hidden">
      {/* Background Quantum Ambiance */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-black pointer-events-none" />
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none animate-pulse-glow" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none animate-pulse-glow" />

      <div className="container mx-auto max-w-6xl relative z-10">
        
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center space-x-2 text-gray-400 hover:text-white mb-6 transition-colors cursor-pointer group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-semibold">Back to Workspace</span>
        </button>

        {/* Success Confirmation Modal / Screen */}
        {receipt ? (
          <div className="max-w-2xl mx-auto rounded-3xl bg-slate-900/90 border border-emerald-500/40 p-8 sm:p-10 shadow-2xl backdrop-blur-2xl animate-scale-in">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/50 text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
                <CheckCheck className="w-8 h-8" />
              </div>
              <h2 className="text-3xl font-extrabold text-white">Payment Successful!</h2>
              <p className="text-sm text-gray-300">
                Your payment of <strong className="text-white">${receipt.amount.toFixed(2)} USD</strong> has been received and credited to our merchant account.
              </p>
            </div>

            {/* Official Receipt Card */}
            <div className="mt-8 p-6 rounded-2xl bg-black/60 border border-slate-800 space-y-4 font-sans print:border-black print:text-black">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center space-x-2">
                  <FileText className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs uppercase font-mono tracking-wider text-gray-400">Official Receipt</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
                  PAID & VERIFIED
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-gray-500 block">Transaction Reference</span>
                  <span className="font-mono font-bold text-white text-sm">{receipt.transaction_id}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Date & Time</span>
                  <span className="font-medium text-gray-300">{new Date(receipt.timestamp).toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Credited Account</span>
                  <span className="font-semibold text-cyan-300">{receipt.merchant_destination}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Payment Method</span>
                  <span className="capitalize font-medium text-gray-300">{receipt.payment_method}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Subscription Tier</span>
                  <span className="font-bold text-yellow-400">Premium (All 100 Solutions Unlocked)</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Valid Until</span>
                  <span className="font-medium text-gray-300">{new Date(receipt.subscription_end).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <button
                onClick={handlePrintReceipt}
                className="flex-1 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm flex items-center justify-center space-x-2 border border-slate-700 transition-all cursor-pointer"
              >
                <Printer className="w-4 h-4 text-gray-300" />
                <span>Print / Save Invoice</span>
              </button>
              <button
                onClick={() => navigate('/problems')}
                className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-sm flex items-center justify-center space-x-2 shadow-lg shadow-cyan-500/20 transition-all cursor-pointer"
              >
                <Crown className="w-4 h-4" />
                <span>Go to Problems (Solutions Unlocked)</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-8">
            
            {/* Left Side: Order Summary */}
            <div className="lg:col-span-5 space-y-6">
              <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/70 border border-yellow-500/30 backdrop-blur-2xl shadow-xl relative overflow-hidden">
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-yellow-500/10 rounded-full blur-2xl pointer-events-none" />

                <div className="flex items-center space-x-3 mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-lg shadow-yellow-500/30">
                    <Crown className="w-6 h-6 text-black" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Quantum Premium</h3>
                    <p className="text-xs text-yellow-400 font-semibold tracking-wide uppercase">All 100 Solutions Unlocked</p>
                  </div>
                </div>

                {/* Plan Highlights */}
                <div className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-3 mb-6">
                  {[
                    'Unlock full solutions for all 100 quantum mechanics problems',
                    'Complete analytical step-by-step mathematical proofs',
                    'Executable Qiskit circuit implementation code & gates',
                    'Unlimited 1024-shot statevector and probability simulations',
                    'Verified student certificate upon module completion'
                  ].map((feat, idx) => (
                    <div key={idx} className="flex items-start space-x-2.5 text-xs text-gray-300">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>

                {/* Pricing Calculation */}
                <div className="space-y-3 pt-3 border-t border-slate-800 text-sm">
                  <div className="flex justify-between text-gray-400 text-xs">
                    <span>Monthly Access</span>
                    <span className="font-mono text-white">$50.00</span>
                  </div>
                  <div className="flex justify-between text-gray-400 text-xs">
                    <span>Platform & Simulation Fee</span>
                    <span className="font-mono text-emerald-400">FREE</span>
                  </div>
                  <div className="flex justify-between text-gray-400 text-xs">
                    <span>Tax</span>
                    <span className="font-mono text-white">$0.00</span>
                  </div>
                  <div className="flex justify-between items-baseline pt-3 border-t border-slate-800">
                    <span className="font-bold text-base text-white">Total Amount Due</span>
                    <div className="text-right">
                      <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-orange-400 to-pink-400">
                        $50.00
                      </span>
                      <span className="text-xs text-gray-500 block">USD</span>
                    </div>
                  </div>
                </div>

                {/* Merchant Account Notice */}
                <div className="mt-6 p-3.5 rounded-xl bg-cyan-950/30 border border-cyan-800/40 text-xs space-y-1">
                  <span className="text-cyan-400 font-bold block flex items-center space-x-1.5">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Designated Merchant Beneficiary</span>
                  </span>
                  <p className="text-gray-300 text-[11px] leading-relaxed">
                    Funds are deposited directly into our official business account: <br />
                    <strong className="text-white">{merchantConfig.account_holder}</strong>
                  </p>
                </div>

                {/* Security guarantee */}
                <div className="mt-4 flex items-center justify-center space-x-2 text-[11px] text-gray-400">
                  <Shield className="w-3.5 h-3.5 text-emerald-400" />
                  <span>256-bit encrypted secure checkout</span>
                </div>
              </div>
            </div>

            {/* Right Side: Payment Methods & Checkout */}
            <div className="lg:col-span-7">
              <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/70 border border-cyan-500/20 backdrop-blur-2xl shadow-2xl">
                
                <div className="mb-6">
                  <h2 className="text-2xl font-black text-white">Payment Selection</h2>
                  <p className="text-xs text-gray-400 mt-1">
                    Choose your preferred payment method to transfer $50.00 to our account.
                  </p>
                </div>

                {/* Payment Method Selector Tabs */}
                <div className="grid grid-cols-3 gap-2 mb-6">
                  <button
                    type="button"
                    onClick={() => { setPaymentMethod('card'); setError(null); }}
                    className={`py-3 px-3 rounded-2xl text-xs font-bold flex flex-col items-center justify-center space-y-1.5 border transition-all cursor-pointer ${
                      paymentMethod === 'card'
                        ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/20 border-cyan-400 text-white shadow-lg shadow-cyan-500/10'
                        : 'bg-black/40 border-slate-800 text-gray-400 hover:text-white hover:border-slate-700'
                    }`}
                  >
                    <CreditCard className="w-5 h-5 text-cyan-400" />
                    <span>Credit / Debit Card</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setPaymentMethod('upi'); setError(null); }}
                    className={`py-3 px-3 rounded-2xl text-xs font-bold flex flex-col items-center justify-center space-y-1.5 border transition-all cursor-pointer ${
                      paymentMethod === 'upi'
                        ? 'bg-gradient-to-r from-purple-500/20 to-pink-600/20 border-purple-400 text-white shadow-lg shadow-purple-500/10'
                        : 'bg-black/40 border-slate-800 text-gray-400 hover:text-white hover:border-slate-700'
                    }`}
                  >
                    <QrCode className="w-5 h-5 text-purple-400" />
                    <span>UPI / QR Scan</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setPaymentMethod('netbanking'); setError(null); }}
                    className={`py-3 px-3 rounded-2xl text-xs font-bold flex flex-col items-center justify-center space-y-1.5 border transition-all cursor-pointer ${
                      paymentMethod === 'netbanking'
                        ? 'bg-gradient-to-r from-emerald-500/20 to-teal-600/20 border-emerald-400 text-white shadow-lg shadow-emerald-500/10'
                        : 'bg-black/40 border-slate-800 text-gray-400 hover:text-white hover:border-slate-700'
                    }`}
                  >
                    <Building2 className="w-5 h-5 text-emerald-400" />
                    <span>Bank Transfer</span>
                  </button>
                </div>

                {/* Error Banner */}
                {error && (
                  <div className="mb-6 p-4 rounded-xl bg-red-950/40 border border-red-500/40 text-red-300 text-xs flex items-start space-x-2.5 animate-fade-in-up">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    <div className="flex-1 leading-relaxed">{error}</div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                  
                  {/* --- CARD PAYMENT FORM --- */}
                  {paymentMethod === 'card' && (
                    <div className="space-y-4 animate-fade-in-up">
                      
                      {/* Live Card Preview */}
                      <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-800 via-slate-900 to-black border border-slate-700 shadow-xl relative overflow-hidden">
                        <div className="flex justify-between items-start mb-6">
                          <span className="text-xs font-mono font-bold text-cyan-400 tracking-widest">QKRISHI PLATINUM</span>
                          <span className="text-xs font-black font-mono px-2 py-0.5 rounded bg-white/10 text-white tracking-widest">
                            {getCardType(formData.cardNumber)}
                          </span>
                        </div>
                        <div className="text-lg font-mono tracking-widest text-white mb-4">
                          {formData.cardNumber || '•••• •••• •••• ••••'}
                        </div>
                        <div className="flex justify-between items-end text-xs text-gray-400">
                          <div>
                            <span className="text-[10px] block text-gray-500">CARDHOLDER</span>
                            <span className="font-semibold text-white uppercase">{formData.cardName || 'YOUR NAME'}</span>
                          </div>
                          <div>
                            <span className="text-[10px] block text-gray-500">EXPIRES</span>
                            <span className="font-mono text-white">{formData.expiry || 'MM/YY'}</span>
                          </div>
                        </div>
                      </div>

                      {/* Card Number */}
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                          Card Number
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                            <CreditCard className="w-4 h-4 text-cyan-400" />
                          </div>
                          <input
                            type="text"
                            value={formData.cardNumber}
                            onChange={handleCardNumberChange}
                            placeholder="4111 2222 3333 4444"
                            className="w-full pl-10 pr-4 py-3 rounded-xl bg-black/50 border border-slate-800 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 text-sm text-white font-mono placeholder-gray-500 outline-none transition-all"
                            required
                          />
                        </div>
                      </div>

                      {/* Cardholder Name */}
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                          Cardholder Full Name
                        </label>
                        <input
                          type="text"
                          value={formData.cardName}
                          onChange={(e) => setFormData({ ...formData, cardName: e.target.value })}
                          placeholder="Name as printed on card"
                          className="w-full px-4 py-3 rounded-xl bg-black/50 border border-slate-800 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 text-sm text-white placeholder-gray-500 outline-none transition-all"
                          required
                        />
                      </div>

                      {/* Expiry and CVV */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                            Expiry Date
                          </label>
                          <input
                            type="text"
                            value={formData.expiry}
                            onChange={handleExpiryChange}
                            placeholder="MM/YY"
                            className="w-full px-4 py-3 rounded-xl bg-black/50 border border-slate-800 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 text-sm text-white font-mono placeholder-gray-500 outline-none transition-all"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                            CVV / CVC
                          </label>
                          <div className="relative">
                            <input
                              type="password"
                              maxLength={4}
                              value={formData.cvv}
                              onChange={(e) => setFormData({ ...formData, cvv: e.target.value.replace(/\D/g, '') })}
                              placeholder="123"
                              className="w-full px-4 py-3 rounded-xl bg-black/50 border border-slate-800 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 text-sm text-white font-mono placeholder-gray-500 outline-none transition-all"
                              required
                            />
                            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-500">
                              <Lock className="w-3.5 h-3.5" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* --- UPI PAYMENT FORM --- */}
                  {paymentMethod === 'upi' && (
                    <div className="space-y-5 animate-fade-in-up">
                      
                      {/* Official Merchant Receiver Card */}
                      <div className="p-5 rounded-2xl bg-purple-950/20 border border-purple-500/30 space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs uppercase font-mono font-bold text-purple-300">
                            Our Official UPI Account
                          </span>
                          <span className="text-[11px] text-emerald-400 flex items-center space-x-1">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            <span>Verified Merchant</span>
                          </span>
                        </div>

                        {/* UPI ID Copy Box */}
                        <div className="flex items-center justify-between p-3 rounded-xl bg-black/60 border border-slate-800">
                          <div>
                            <span className="text-[10px] text-gray-500 block">MERCHANT UPI ID</span>
                            <span className="font-mono text-sm font-bold text-purple-300">
                              {merchantConfig.upi.upi_id}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(merchantConfig.upi.upi_id, 'upi')}
                            className="p-2 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 text-xs flex items-center space-x-1 transition-all cursor-pointer"
                          >
                            {copiedField === 'upi' ? <CheckCheck className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                            <span>{copiedField === 'upi' ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>

                        {/* QR Code Scan Area */}
                        <div className="p-4 rounded-xl bg-black/40 border border-slate-800/80 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
                          <div className="w-32 h-32 bg-white p-2 rounded-xl flex items-center justify-center shrink-0 shadow-lg">
                            <img 
                              src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(merchantConfig.upi.qr_payload)}`}
                              alt="UPI QR Code"
                              className="w-full h-full object-contain"
                              onError={(e: any) => {
                                e.target.onerror = null;
                                e.target.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="%23222"/><text x="50" y="55" fill="%23fff" font-size="12" text-anchor="middle">UPI QR</text></svg>';
                              }}
                            />
                          </div>
                          <div className="space-y-1">
                            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Scan & Pay $50.00</h4>
                            <p className="text-[11px] text-gray-400 leading-relaxed">
                              Open Google Pay, PhonePe, Paytm, or BHIM, scan the QR code to credit our account, then paste the 12-digit UTR below.
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Transaction Reference / UTR Input */}
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                          Your UPI ID or 12-Digit UTR / Transaction Reference Number
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                            <Zap className="w-4 h-4 text-purple-400" />
                          </div>
                          <input
                            type="text"
                            value={formData.upiUtr}
                            onChange={(e) => setFormData({ ...formData, upiUtr: e.target.value })}
                            placeholder="e.g. 432109876543 or student@okhdfcbank"
                            className="w-full pl-10 pr-4 py-3 rounded-xl bg-black/50 border border-slate-800 focus:border-purple-400 focus:ring-1 focus:ring-purple-400 text-sm text-white font-mono placeholder-gray-500 outline-none transition-all"
                            required
                          />
                        </div>
                        <p className="text-[11px] text-gray-500 mt-1">
                          Payment will be verified and credited directly to {merchantConfig.account_holder}.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* --- BANK TRANSFER FORM --- */}
                  {paymentMethod === 'netbanking' && (
                    <div className="space-y-5 animate-fade-in-up">
                      
                      {/* Official Corporate Bank Account Card */}
                      <div className="p-5 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-3">
                        <div className="flex items-center justify-between pb-2 border-b border-emerald-500/20">
                          <span className="text-xs uppercase font-mono font-bold text-emerald-300">
                            Direct Deposit Bank Account
                          </span>
                          <span className="text-[11px] text-emerald-400 font-semibold">Corporate Beneficiary</span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                          <div className="p-3 rounded-xl bg-black/50 border border-slate-800">
                            <span className="text-[10px] text-gray-500 block">BENEFICIARY NAME</span>
                            <span className="font-semibold text-white">{merchantConfig.bank.account_holder}</span>
                          </div>

                          <div className="p-3 rounded-xl bg-black/50 border border-slate-800">
                            <span className="text-[10px] text-gray-500 block">BANK NAME</span>
                            <span className="font-semibold text-white">{merchantConfig.bank.bank_name}</span>
                          </div>

                          <div className="p-3 rounded-xl bg-black/50 border border-slate-800 flex justify-between items-center">
                            <div>
                              <span className="text-[10px] text-gray-500 block">ACCOUNT NUMBER</span>
                              <span className="font-mono font-bold text-emerald-300">{merchantConfig.bank.account_number}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => copyToClipboard(merchantConfig.bank.account_number, 'acc')}
                              className="text-gray-400 hover:text-white p-1 cursor-pointer"
                            >
                              {copiedField === 'acc' ? <CheckCheck className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>

                          <div className="p-3 rounded-xl bg-black/50 border border-slate-800 flex justify-between items-center">
                            <div>
                              <span className="text-[10px] text-gray-500 block">IFSC / SWIFT CODE</span>
                              <span className="font-mono font-bold text-emerald-300">{merchantConfig.bank.ifsc} / {merchantConfig.bank.swift}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => copyToClipboard(merchantConfig.bank.ifsc, 'ifsc')}
                              className="text-gray-400 hover:text-white p-1 cursor-pointer"
                            >
                              {copiedField === 'ifsc' ? <CheckCheck className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Transaction Reference */}
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                          Wire / IMPS / NEFT Transfer Reference ID
                        </label>
                        <input
                          type="text"
                          value={formData.bankReference}
                          onChange={(e) => setFormData({ ...formData, bankReference: e.target.value })}
                          placeholder="e.g. HDFC20261127001928"
                          className="w-full px-4 py-3 rounded-xl bg-black/50 border border-slate-800 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 text-sm text-white font-mono placeholder-gray-500 outline-none transition-all"
                          required
                        />
                        <p className="text-[11px] text-gray-500 mt-1">
                          Please enter your bank transfer reference after transferring $50.00 to activate your subscription instantly.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full mt-4 py-4 px-6 rounded-2xl bg-gradient-to-r from-yellow-400 via-orange-500 to-pink-500 hover:from-yellow-500 hover:via-orange-600 hover:to-pink-600 text-black font-extrabold text-base tracking-wide flex items-center justify-center space-x-2.5 shadow-xl shadow-yellow-500/20 hover:shadow-yellow-500/40 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                        <span>Processing & Crediting Account...</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-5 h-5" />
                        <span>Confirm & Pay $50.00 to {merchantConfig.business_name}</span>
                        <Sparkles className="w-5 h-5" />
                      </>
                    )}
                  </button>

                  <p className="text-center text-[11px] text-gray-500">
                    Payment is automatically processed and logged to merchant account ledger with verifiable transaction receipt.
                  </p>
                </form>

              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
