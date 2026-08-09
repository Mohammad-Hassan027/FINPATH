import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ShieldCheck, Search, FileText, Calculator, AlertTriangle, Flag, Globe, Lock, Activity } from 'lucide-react';
import { motion } from 'framer-motion';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenReportModal: () => void;
}

export function Navbar({ activeTab, setActiveTab, onOpenReportModal }: NavbarProps) {
  const { t, i18n } = useTranslation();
  const [currentLang, setCurrentLang] = useState('en');
  const [tickerText, setTickerText] = useState("ICICI Loans24 Instant - Impersonating ICICI Bank. Demands Rs 2,500 advance UPI fee.");

  const toggleLanguage = () => {
    const newLang = currentLang === 'en' ? 'hi' : 'en';
    i18n.changeLanguage(newLang);
    setCurrentLang(newLang);
  };

  const navItems = [
    { id: 'search', label: t('nav.home'), icon: Search },
    { id: 'forensics', label: t('nav.forensics'), icon: Lock },
    { id: 'docAnalyzer', label: t('nav.docAnalyzer'), icon: FileText },
    { id: 'dti', label: t('nav.dtiCalculator'), icon: Calculator },
    { id: 'scamRadar', label: t('nav.scamRadar'), icon: Activity },
    { id: 'admin', label: t('nav.admin'), icon: ShieldCheck }
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-fin-dark/90 backdrop-blur-xl">
      {/* Live Scam Radar Ticker Bar */}
      <div className="w-full bg-red-950/80 border-b border-red-800/40 px-4 py-1.5 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 overflow-hidden">
          <span className="flex items-center gap-1 font-bold text-red-400 uppercase tracking-wider text-[10px] bg-red-900/60 px-2 py-0.5 rounded border border-red-500/30 whitespace-nowrap">
            <AlertTriangle className="w-3 h-3 text-red-400 animate-bounce" />
            {t('scamRadar.liveTicker')}
          </span>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            key={tickerText}
            className="text-red-200 truncate font-mono text-[11px]"
          >
            {tickerText}
          </motion.div>
        </div>
        <button
          onClick={() => setActiveTab('scamRadar')}
          className="text-[11px] text-red-300 hover:text-white underline whitespace-nowrap ml-4 hidden md:inline-block font-mono"
        >
          View All Threat Reports →
        </button>
      </div>

      {/* Main Navigation Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Logo & Brand */}
        <div 
          onClick={() => setActiveTab('search')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 p-0.5 shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-fin-dark rounded-[10px] flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-emerald-400 group-hover:rotate-12 transition-transform" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xl font-black tracking-tight text-white font-mono">FinPath</span>
              <span className="text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded">
                RBI SAFETY
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium hidden sm:block">
              {t('app.subtitle')}
            </p>
          </div>
        </div>

        {/* Desktop Nav Tabs */}
        <nav className="hidden lg:flex items-center gap-1 bg-slate-900/80 p-1.5 rounded-xl border border-slate-800">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all ${
                  isActive
                    ? 'text-emerald-400 bg-slate-800 shadow-md'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                {item.label}
                {isActive && (
                  <motion.div
                    layoutId="activeNavTab"
                    className="absolute inset-0 rounded-lg border border-emerald-500/40 pointer-events-none"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Action Controls: Report Fraud & Language Toggle */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Language Switcher */}
          <button
            onClick={toggleLanguage}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-xs font-semibold text-slate-300 border border-slate-700 transition-colors"
            title="Toggle Language (English / Hindi)"
          >
            <Globe className="w-3.5 h-3.5 text-cyan-400" />
            <span className="font-mono">{currentLang === 'en' ? 'EN | हिंदी' : 'हिंदी | EN'}</span>
          </button>

          {/* Report Fraud CTA Button */}
          <button
            onClick={onOpenReportModal}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white text-xs font-bold shadow-lg shadow-red-900/30 transition-all hover:scale-105"
          >
            <Flag className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t('reportModal.title').split(' ')[0]} {t('reportModal.title').split(' ')[1]}</span>
            <span className="sm:hidden">Report</span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Strip */}
      <div className="lg:hidden flex items-center justify-around bg-slate-900/95 border-t border-slate-800 px-2 py-2 text-xs overflow-x-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 px-3 py-1 rounded-md text-[11px] font-medium whitespace-nowrap ${
                isActive ? 'text-emerald-400 bg-slate-800' : 'text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
}
