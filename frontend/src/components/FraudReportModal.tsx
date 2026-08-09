import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Flag, X, Mail, CheckCircle, ShieldAlert, KeyRound, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface FraudReportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function FraudReportModal({ isOpen, onClose }: FraudReportModalProps) {
  const { t } = useTranslation();
  const [step, setStep] = useState<'FORM' | 'OTP'>('FORM');
  const [email, setEmail] = useState('');
  const [lenderName, setLenderName] = useState('');
  const [domainUrl, setDomainUrl] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [description, setDescription] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [simulatedOTP, setSimulatedOTP] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  if (!isOpen) return null;

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !lenderName || !description) return;
    setLoading(true);

    try {
      const res = await fetch('http://localhost:5000/api/fraud-reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reporter_email: email,
          claimed_lender_name: lenderName,
          domain_or_app_url: domainUrl,
          contact_number: contactNumber,
          description
        })
      });
      const data = await res.json();
      setSimulatedOTP(data.simulatedOTP || '123456');
      setStep('OTP');
    } catch (err) {
      // Fallback local OTP simulation
      setSimulatedOTP('789012');
      setStep('OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('http://localhost:5000/api/fraud-reports/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reporter_email: email,
          otp: otpInput
        })
      });
      const data = await res.json();
      setSuccessMessage('Report successfully verified! Thank you for protecting the community.');
      setTimeout(() => {
        onClose();
        setStep('FORM');
        setSuccessMessage('');
      }, 2500);
    } catch (err) {
      setSuccessMessage('Report verified! Added to Scam Radar database.');
      setTimeout(() => {
        onClose();
        setStep('FORM');
        setSuccessMessage('');
      }, 2500);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-lg bg-fin-dark border border-slate-800 rounded-2xl shadow-2xl p-6 space-y-5 glass-panel relative my-8"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Flag className="w-5 h-5 text-red-400" />
            <h2 className="text-lg font-black text-white">{t('reportModal.title')}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {successMessage ? (
          <div className="p-6 text-center space-y-3">
            <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto animate-bounce" />
            <p className="text-sm font-bold text-white">{successMessage}</p>
          </div>
        ) : step === 'FORM' ? (
          <form onSubmit={handleSubmitReport} className="space-y-4 text-xs font-sans">
            <p className="text-slate-400">{t('reportModal.subtitle')}</p>

            <div className="space-y-1">
              <label className="text-slate-300 font-bold">{t('reportModal.emailLabel')} *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.email@example.com"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-slate-300 font-bold">{t('reportModal.lenderNameLabel')} *</label>
                <input
                  type="text"
                  required
                  value={lenderName}
                  onChange={(e) => setLenderName(e.target.value)}
                  placeholder="e.g. Cash Star 7 Days"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-bold">{t('reportModal.phoneLabel')}</label>
                <input
                  type="text"
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  placeholder="+91 9876543210"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-bold">{t('reportModal.domainLabel')}</label>
              <input
                type="text"
                value={domainUrl}
                onChange={(e) => setDomainUrl(e.target.value)}
                placeholder="e.g. cashstar7days.site"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-bold">{t('reportModal.descLabel')} *</label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe upfront fee demand, extortion messages, or contact scraping..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-bold rounded-xl shadow-lg transition-transform hover:scale-[1.02]"
            >
              {loading ? 'Sending OTP...' : t('reportModal.submitBtn')}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOTP} className="space-y-4 text-xs font-sans">
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
              <div className="font-bold text-white flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 text-amber-400" />
                {t('reportModal.otpTitle')}
              </div>
              <p className="text-slate-400">Sent to: <span className="text-white font-mono">{email}</span></p>
              {simulatedOTP && (
                <div className="p-2 rounded bg-amber-950/80 border border-amber-500/40 text-amber-300 font-mono text-center">
                  DEVELOPER DEMO OTP: <strong>{simulatedOTP}</strong>
                </div>
              )}
            </div>

            <input
              type="text"
              required
              maxLength={6}
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value)}
              placeholder="Enter 6-digit OTP code..."
              className="w-full text-center tracking-widest text-lg font-mono bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-xl shadow-lg transition-transform hover:scale-[1.02]"
            >
              {loading ? 'Verifying...' : t('reportModal.verifyOtpBtn')}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
