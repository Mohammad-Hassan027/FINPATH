import React from 'react';
import { ShieldAlert, AlertTriangle, X, Check, Lock, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface SafetyAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  lenderName?: string;
}

export function SafetyAlertModal({ isOpen, onClose, lenderName = 'Unverified Loan App' }: SafetyAlertModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ type: "spring", stiffness: 350, damping: 25 }}
        className="w-full max-w-lg bg-fin-dark border-2 border-red-500/60 rounded-2xl shadow-2xl p-6 space-y-6 relative overflow-hidden glass-panel-danger"
      >
        {/* Glow Ring */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-red-500/20 rounded-full blur-2xl pointer-events-none" />

        {/* Top Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-red-950 border border-red-500/40 flex items-center justify-center shrink-0 shadow-lg">
              <ShieldAlert className="w-7 h-7 text-red-400 animate-bounce" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-red-400 bg-red-900/60 px-2 py-0.5 rounded border border-red-500/30 font-mono">
                HIGH PRIORITY SAFETY ALERT
              </span>
              <h2 className="text-xl font-black text-white mt-0.5">
                NEVER PAY UPFRONT FEES
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Warning Body Text */}
        <div className="space-y-3 text-xs text-red-100 font-sans leading-relaxed">
          <p className="p-3 rounded-xl bg-red-950/80 border border-red-800/60 font-semibold">
            You are attempting an action related to <strong className="text-white underline">{lenderName}</strong>. Legitimate RBI-registered banks & NBFCs NEVER ask for advance processing fees before loan disbursal.
          </p>

          <div className="space-y-2 pt-1 font-mono text-[11px]">
            <div className="flex items-center gap-2 text-red-300">
              <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
              Do NOT transfer money over UPI to personal numbers.
            </div>
            <div className="flex items-center gap-2 text-red-300">
              <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
              Do NOT grant phone contact list permissions to unverified APKs.
            </div>
            <div className="flex items-center gap-2 text-red-300">
              <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
              Do NOT share bank passwords or Aadhaar OTPs.
            </div>
          </div>
        </div>

        {/* Modal CTAs */}
        <div className="pt-3 border-t border-red-900/60 flex items-center gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 bg-red-600 hover:bg-red-500 text-white text-xs font-extrabold rounded-xl shadow-lg transition-transform hover:scale-105"
          >
            I UNDERSTAND — CANCEL RISKY TRANSACTION
          </button>
        </div>
      </motion.div>
    </div>
  );
}
