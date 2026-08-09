import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Calculator, ShieldAlert, CheckCircle, AlertTriangle, Info, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export function DTIHealthCalculator() {
  const { t } = useTranslation();
  const [netIncome, setNetIncome] = useState<number>(45000);
  const [existingEMIs, setExistingEMIs] = useState<number>(12000);
  const [proposedEMI, setProposedEMI] = useState<number>(6500);

  // Compute DTI Ratio
  const totalDebt = existingEMIs + proposedEMI;
  const dtiRatio = netIncome > 0 ? Math.round((totalDebt / netIncome) * 100) : 0;

  // Determine status thresholds
  let recommendation = 'LIKELY AFFORDABLE';
  let recommendation_hi = 'संभाव्य रूप से वहन योग्य';
  let statusColor = 'emerald';
  let adviceText = 'Your debt obligations are well within safe financial limits (< 35% DTI). Borrowing this loan is unlikely to cause financial distress.';

  if (dtiRatio > 50) {
    recommendation = 'AVOID';
    recommendation_hi = 'बचें (अत्यधिक जोखिम)';
    statusColor = 'red';
    adviceText = 'CRITICAL OVER-INDEBTEDNESS ALERT: More than 50% of your income goes to EMIs. Taking this loan puts you at high risk of debt trap & default.';
  } else if (dtiRatio >= 35) {
    recommendation = 'CAUTION';
    recommendation_hi = 'सावधानी बरतें';
    statusColor = 'amber';
    adviceText = 'MODERATE DEBT STRESS: 35%-50% of monthly income is allocated to debt. Proceed with caution and avoid additional short-term loans.';
  }

  // SVG Gauge calculations
  const circumference = 2 * Math.PI * 70;
  const strokeDashoffset = circumference - (Math.min(100, dtiRatio) / 100) * (circumference * 0.75);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-900 border border-slate-700 text-slate-300 text-xs font-bold font-mono">
          <Calculator className="w-3.5 h-3.5 text-emerald-400" />
          FINANCIAL HEALTH ADVISORY ENGINE
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
          {t('dti.title')}
        </h1>
        <p className="text-slate-400 text-sm max-w-xl mx-auto">
          {t('dti.desc')}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        {/* Left Column: Interactive Input Controls */}
        <div className="md:col-span-7 glass-panel p-6 rounded-2xl border border-slate-800 space-y-5">
          {/* Income Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-bold">
              <span className="text-slate-300">{t('dti.monthlyIncome')}</span>
              <span className="text-emerald-400 font-mono text-sm">₹{netIncome.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min={10000}
              max={200000}
              step={2000}
              value={netIncome}
              onChange={(e) => setNetIncome(Number(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
          </div>

          {/* Existing EMIs Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-bold">
              <span className="text-slate-300">{t('dti.existingEMIs')}</span>
              <span className="text-cyan-400 font-mono text-sm">₹{existingEMIs.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min={0}
              max={100000}
              step={1000}
              value={existingEMIs}
              onChange={(e) => setExistingEMIs(Number(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            />
          </div>

          {/* Proposed EMI Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-bold">
              <span className="text-slate-300">{t('dti.proposedEMI')}</span>
              <span className="text-amber-400 font-mono text-sm">₹{proposedEMI.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min={0}
              max={50000}
              step={500}
              value={proposedEMI}
              onChange={(e) => setProposedEMI(Number(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
          </div>

          {/* Summary Math Strip */}
          <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono text-slate-400">
            <span>Total Monthly EMIs: <strong className="text-white">₹{totalDebt.toLocaleString()}</strong></span>
            <span>Net Income: <strong className="text-white">₹{netIncome.toLocaleString()}</strong></span>
          </div>
        </div>

        {/* Right Column: Dynamic SVG DTI Gauge & Advisory Card */}
        <div className="md:col-span-5 glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col items-center justify-center space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {t('dti.dtiResult')}
          </span>

          {/* Interactive SVG Radial Gauge */}
          <div className="relative w-44 h-44 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
              {/* Background Arc */}
              <circle
                cx="80"
                cy="80"
                r="70"
                stroke="#1E293B"
                strokeWidth="12"
                fill="transparent"
              />
              {/* Animated Progress Arc */}
              <circle
                cx="80"
                cy="80"
                r="70"
                stroke={statusColor === 'emerald' ? '#10B981' : statusColor === 'amber' ? '#F59E0B' : '#EF4444'}
                strokeWidth="12"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-500 ease-out"
              />
            </svg>

            {/* Gauge Center Content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className={`text-4xl font-black font-mono ${
                statusColor === 'emerald' ? 'text-emerald-400' : statusColor === 'amber' ? 'text-amber-400' : 'text-red-400 animate-pulse'
              }`}>
                {dtiRatio}%
              </span>
              <span className="text-[10px] font-semibold uppercase text-slate-400">DTI Ratio</span>
            </div>
          </div>

          {/* Advisory Threshold Badge */}
          <div className={`w-full p-4 rounded-xl border text-center space-y-1.5 ${
            statusColor === 'emerald' ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200' :
            statusColor === 'amber' ? 'bg-amber-950/60 border-amber-500/40 text-amber-200' :
            'bg-red-950/60 border-red-500/40 text-red-200'
          }`}>
            <div className="font-extrabold text-sm uppercase tracking-wide flex items-center justify-center gap-1.5">
              {statusColor === 'emerald' && <CheckCircle className="w-4 h-4 text-emerald-400" />}
              {statusColor === 'amber' && <AlertTriangle className="w-4 h-4 text-amber-400" />}
              {statusColor === 'red' && <ShieldAlert className="w-4 h-4 text-red-400 animate-bounce" />}
              {recommendation}
            </div>
            <p className="text-xs leading-relaxed font-sans">{adviceText}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
