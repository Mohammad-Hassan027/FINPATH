import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, ShieldAlert, CheckCircle, AlertTriangle, XCircle, ExternalLink, ArrowRight, Filter, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Fuse from 'fuse.js';

import { Hero3DCanvas } from './3d/Hero3DCanvas';

export interface Lender {
  id: string;
  name: string;
  legal_name: string;
  cin_or_registration_no: string;
  category: 'BANK' | 'NBFC' | 'UNREGISTERED_APP' | 'SUSPECTED_FRAUD';
  status: 'VERIFIED' | 'UNVERIFIED' | 'BLACK-LISTED' | 'UNDER_REVIEW';
  official_domains: string[];
  app_package_names: string[];
  overall_score: number;
}

interface LenderSearchProps {
  lenders: Lender[];
  onSelectLender: (lender: Lender) => void;
  onOpenSafetyAlert: (lenderName: string) => void;
}

export function LenderSearch({ lenders, onSelectLender, onOpenSafetyAlert }: LenderSearchProps) {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // Fuse.js client-side fuzzy search assist
  const fuse = useMemo(() => {
    return new Fuse(lenders, {
      keys: ['name', 'legal_name', 'official_domains', 'app_package_names', 'cin_or_registration_no'],
      threshold: 0.35
    });
  }, [lenders]);

  // Impersonation Guard logic: check if query contains bank names but unverified domains
  const impersonationWarning = useMemo(() => {
    if (!searchQuery.trim()) return null;
    const q = searchQuery.toLowerCase().trim();
    const verifiedBanks = lenders.filter(l => l.category === 'BANK' || l.status === 'VERIFIED');
    
    const matchedBank = verifiedBanks.find(bank => {
      const bankKeyword = bank.name.toLowerCase().replace(' bank', '');
      return q.includes(bankKeyword) && !bank.official_domains.some(d => q.includes(d));
    });

    if (matchedBank) {
      return {
        query: searchQuery,
        targetBank: matchedBank.name,
        officialDomains: matchedBank.official_domains
      };
    }
    return null;
  }, [searchQuery, lenders]);

  // Filtered lenders list
  const filteredLenders = useMemo(() => {
    let list = lenders;

    if (searchQuery.trim()) {
      const searchRes = fuse.search(searchQuery.trim());
      list = searchRes.map(r => r.item);
    }

    if (selectedCategory !== 'ALL') {
      list = list.filter(l => l.category === selectedCategory);
    }

    return list;
  }, [lenders, searchQuery, selectedCategory, fuse]);

  const categories = [
    { id: 'ALL', label: 'All Entities' },
    { id: 'BANK', label: 'Verified Banks' },
    { id: 'NBFC', label: 'Regulated NBFCs' },
    { id: 'UNREGISTERED_APP', label: 'Unregistered Apps' },
    { id: 'SUSPECTED_FRAUD', label: 'Flagged Fraud Apps' }
  ];

  return (
    <div className="space-[#space] space-y-8 max-w-7xl mx-auto px-4 py-6">
      {/* 3D Interactive Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Column: Mission & Search CTA */}
        <div className="lg:col-span-6 space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/30 text-emerald-400 text-xs font-bold font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            {t('hero.badge')}
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-tight">
            {t('hero.title')}
          </h1>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            {t('hero.description')}
          </p>

          {/* Search Input Box */}
          <div className="relative pt-2">
            <div className="relative flex items-center">
              <Search className="w-5 h-5 absolute left-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('hero.searchPlaceholder')}
                className="w-full pl-12 pr-28 py-3.5 bg-slate-900/90 border border-slate-700 rounded-xl text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent shadow-xl"
              />
              <button
                onClick={() => setSearchQuery(searchQuery)}
                className="absolute right-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-black text-xs font-bold rounded-lg transition-transform hover:scale-105"
              >
                {t('hero.searchBtn')}
              </button>
            </div>

            {/* Popular Entity Quick Badges */}
            <div className="flex flex-wrap items-center gap-2 mt-3 text-xs text-slate-400">
              <span className="font-semibold text-slate-500">{t('hero.popularSearches')}</span>
              {['KreditBee', 'ICICI Loans24', 'State Bank of India', 'Cash Star 7 Days'].map(item => (
                <button
                  key={item}
                  onClick={() => setSearchQuery(item)}
                  className="px-2.5 py-1 rounded-md bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700/60 font-mono transition-colors text-[11px]"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: 3D WebGL Safety Network Graph */}
        <div className="lg:col-span-6">
          <Hero3DCanvas />
        </div>
      </div>

      {/* Impersonation Guard Alert Banner */}
      <AnimatePresence>
        {impersonationWarning && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 rounded-xl bg-red-950/80 border-2 border-red-500/60 shadow-xl flex items-start gap-3 text-red-200"
          >
            <ShieldAlert className="w-6 h-6 text-red-400 shrink-0 mt-0.5 animate-bounce" />
            <div className="space-y-1">
              <h3 className="font-bold text-sm text-red-300 uppercase tracking-wide flex items-center gap-2">
                IMPERSONATION GUARD WARNING: SUSPECTED BRAND FAKE
              </h3>
              <p className="text-xs text-red-100">
                You searched for <span className="font-mono underline font-bold">"{impersonationWarning.query}"</span> which contains keywords of official institution <span className="font-bold text-white">{impersonationWarning.targetBank}</span>.
              </p>
              <div className="text-xs text-red-200 font-mono bg-red-900/60 p-2 rounded border border-red-500/30 mt-2">
                Official verified domains for {impersonationWarning.targetBank}: {impersonationWarning.officialDomains.join(', ')}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                selectedCategory === cat.id
                  ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="text-xs text-slate-400 font-mono">
          Showing <span className="text-emerald-400 font-bold">{filteredLenders.length}</span> entities
        </div>
      </div>

      {/* Lender Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredLenders.map((lender) => {
          const isVerified = lender.status === 'VERIFIED';
          const isBlacklisted = lender.status === 'BLACK-LISTED';
          const isUnderReview = lender.status === 'UNDER_REVIEW';

          const scoreColor = lender.overall_score >= 75 ? 'text-emerald-400 border-emerald-500/30' : lender.overall_score >= 45 ? 'text-amber-400 border-amber-500/30' : 'text-red-400 border-red-500/30';

          return (
            <motion.div
              key={lender.id}
              whileHover={{ y: -4, scale: 1.01 }}
              transition={{ duration: 0.2 }}
              className={`rounded-2xl p-5 glass-panel border flex flex-col justify-between relative overflow-hidden ${
                isBlacklisted ? 'border-red-500/40 bg-red-950/20' : isVerified ? 'border-emerald-500/30' : 'border-slate-800'
              }`}
            >
              {/* Top Status Header */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono uppercase flex items-center gap-1.5 border ${
                    isVerified ? 'bg-emerald-950/80 text-emerald-400 border-emerald-500/40' :
                    isBlacklisted ? 'bg-red-950/80 text-red-400 border-red-500/50 animate-pulse' :
                    'bg-amber-950/80 text-amber-400 border-amber-500/40'
                  }`}>
                    {isVerified && <CheckCircle className="w-3 h-3" />}
                    {isBlacklisted && <XCircle className="w-3 h-3" />}
                    {isUnderReview && <AlertTriangle className="w-3 h-3" />}
                    {lender.status} ({lender.category})
                  </span>

                  {/* Financial Safety Score Badge */}
                  <div className={`px-3 py-1 rounded-xl bg-slate-900 border ${scoreColor} text-right`}>
                    <div className="text-[10px] text-slate-400 uppercase font-semibold">Safety Score</div>
                    <div className="text-lg font-black font-mono leading-none">{lender.overall_score}/100</div>
                  </div>
                </div>

                {/* Lender Name & Legal Info */}
                <h2 className="text-lg font-extrabold text-white tracking-tight leading-snug">
                  {lender.name}
                </h2>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  Legal: {lender.legal_name || lender.name}
                </p>

                {/* Reg / CIN Number */}
                <div className="mt-3 py-1.5 px-3 rounded-lg bg-slate-900/80 border border-slate-800 text-[11px] font-mono text-slate-300 flex items-center justify-between">
                  <span className="text-slate-500">RBI Reg / CIN:</span>
                  <span className="font-bold text-slate-200">{lender.cin_or_registration_no || 'UNREGISTERED'}</span>
                </div>

                {/* Official Domains List */}
                <div className="mt-3 space-y-1">
                  <span className="text-[11px] text-slate-400 font-semibold">{t('lenderCard.officialDomain')}</span>
                  <div className="flex flex-wrap gap-1.5">
                    {lender.official_domains.map((dom, i) => (
                      <span
                        key={i}
                        className={`text-[11px] font-mono px-2 py-0.5 rounded border flex items-center gap-1 ${
                          isBlacklisted ? 'bg-red-950 text-red-300 border-red-800' : 'bg-slate-900 text-cyan-400 border-slate-800'
                        }`}
                      >
                        {dom}
                        <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between gap-2">
                <button
                  onClick={() => onSelectLender(lender)}
                  className="flex-1 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Info className="w-3.5 h-3.5 text-emerald-400" />
                  {t('lenderCard.viewAudit')}
                </button>

                {isBlacklisted && (
                  <button
                    onClick={() => onOpenSafetyAlert(lender.name)}
                    className="py-2 px-3 rounded-xl bg-red-900/60 hover:bg-red-800 text-red-200 text-xs font-bold border border-red-500/40 flex items-center gap-1"
                    title="Pre-Transaction Warning Alert"
                  >
                    <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                    Warn
                  </button>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
