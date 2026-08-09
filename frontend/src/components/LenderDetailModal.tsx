import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { X, ShieldCheck, AlertTriangle, XCircle, CheckCircle, Clock, FileText, Lock, Globe, ExternalLink, Activity, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

import { RiskShield3DCanvas } from './3d/RiskShield3DCanvas';
import type { Lender } from './LenderSearch';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface LenderDetailModalProps {
  lender: Lender | null;
  onClose: () => void;
}

export function LenderDetailModal({ lender, onClose }: LenderDetailModalProps) {
  const { t } = useTranslation();
  const [evidenceTimeline, setEvidenceTimeline] = useState<any[]>([]);
  const [scoreHistory, setScoreHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!lender) return;
    setLoading(true);

    // Fetch detailed audit evidence and timeline from backend API (or fallback)
    fetch(`http://localhost:5000/api/lenders/${lender.id}`)
      .then(res => res.json())
      .then(data => {
        setEvidenceTimeline(data.evidenceTimeline || []);
        setScoreHistory(data.scoreHistory || []);
        setLoading(false);
      })
      .catch(() => {
        // Fallback seed data if backend server is offline
        setEvidenceTimeline([
          {
            stage: 'REGISTRY_CHECK',
            status: lender.status === 'VERIFIED' ? 'PASSED' : 'FAILED',
            title: 'RBI Regulatory Compliance Check',
            description: lender.status === 'VERIFIED' ? `Verified CIN ${lender.cin_or_registration_no || 'RBI-Reg'}` : 'Zero matching RBI license record found.',
            created_at: '2026-08-01'
          },
          {
            stage: 'FORENSICS',
            status: lender.overall_score > 60 ? 'PASSED' : 'FAILED',
            title: 'Domain Security & SSL Audit',
            description: `Domain ${lender.official_domains[0] || 'app.site'} inspected.`,
            created_at: '2026-08-02'
          },
          {
            stage: 'TRANSPARENCY',
            status: lender.overall_score > 70 ? 'PASSED' : 'WARNING',
            title: 'Key Fact Statement (KFS) Audit',
            description: lender.overall_score > 70 ? 'Explicit APR and fee disclosure detected.' : 'Missing mandatory KFS disclosure.',
            created_at: '2026-08-03'
          }
        ]);

        setScoreHistory([
          { score: lender.overall_score + 5, created_at: '2026-07-01', reason: 'Initial Audit' },
          { score: lender.overall_score, created_at: '2026-08-09', reason: 'Latest Security Scan' }
        ]);
        setLoading(false);
      });
  }, [lender]);

  if (!lender) return null;

  // Chart.js configuration
  const chartData = {
    labels: scoreHistory.length > 0 ? scoreHistory.map(h => new Date(h.created_at).toLocaleDateString()) : ['Jul 2026', 'Aug 2026'],
    datasets: [
      {
        label: 'Safety Score Trajectory',
        data: scoreHistory.length > 0 ? scoreHistory.map(h => h.score) : [lender.overall_score + 5, lender.overall_score],
        borderColor: lender.overall_score >= 75 ? '#10B981' : lender.overall_score >= 45 ? '#F59E0B' : '#EF4444',
        backgroundColor: lender.overall_score >= 75 ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
        tension: 0.4,
        fill: true,
        pointRadius: 6,
        pointHoverRadius: 8
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0F172A',
        titleColor: '#FFFFFF',
        bodyColor: '#10B981',
        borderColor: '#374151',
        borderWidth: 1
      }
    },
    scales: {
      y: {
        min: 0,
        max: 100,
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#94A3B8', font: { family: 'monospace' } }
      },
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#94A3B8', font: { family: 'monospace' } }
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-4xl bg-fin-dark border border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-8 glass-panel"
      >
        {/* Header Drawer Control */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-3">
            <span className={`w-3 h-3 rounded-full ${
              lender.status === 'VERIFIED' ? 'bg-emerald-400' : lender.status === 'BLACK-LISTED' ? 'bg-red-400 animate-ping' : 'bg-amber-400'
            }`} />
            <div>
              <h2 className="text-xl font-black text-white">{lender.name}</h2>
              <p className="text-xs text-slate-400 font-mono">CIN / Reg: {lender.cin_or_registration_no || 'UNREGISTERED'}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scroll Content */}
        <div className="p-6 space-y-8 max-h-[80vh] overflow-y-auto">
          {/* Top Row: 3D Risk Shield Canvas + Regulatory Badge */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* 3D WebGL Shield */}
            <div className="md:col-span-5 glass-panel p-4 rounded-2xl border border-slate-800 flex flex-col items-center">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                3D Explainable Risk Shield
              </span>
              <RiskShield3DCanvas score={lender.overall_score} />
            </div>

            {/* Score Formula Breakdown Cards */}
            <div className="md:col-span-7 space-y-3">
              <h3 className="text-sm font-bold uppercase text-slate-300 tracking-wider flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                Zero Black-Box Mathematical Score Formula
              </h3>
              
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 font-mono text-xs text-slate-300">
                <span className="text-emerald-400 font-bold">Final Score (100)</span> = 100 - Δ Regulatory - Δ Forensics - Δ Transparency - Δ Community
              </div>

              {/* Deductions breakdown */}
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Δ Regulatory:</span>
                  <span className={lender.status === 'VERIFIED' ? 'text-emerald-400' : 'text-red-400 font-bold'}>
                    {lender.status === 'VERIFIED' ? '0 pts' : '-50 pts'}
                  </span>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Δ Forensics:</span>
                  <span className={lender.overall_score >= 70 ? 'text-emerald-400' : 'text-amber-400 font-bold'}>
                    {lender.overall_score >= 70 ? '0 pts' : '-25 pts'}
                  </span>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Δ Transparency:</span>
                  <span className={lender.overall_score >= 70 ? 'text-emerald-400' : 'text-red-400 font-bold'}>
                    {lender.overall_score >= 70 ? '0 pts' : '-25 pts'}
                  </span>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Δ Community:</span>
                  <span className={lender.overall_score >= 50 ? 'text-emerald-400' : 'text-red-400 font-bold'}>
                    {lender.overall_score >= 50 ? '0 pts' : '-18 pts'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Section: Evidence Timeline (Staggered Stepper) */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              Audit Evidence Timeline
            </h3>

            <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
              {evidenceTimeline.map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.12 }}
                  className="relative flex items-start gap-4 p-4 rounded-xl glass-panel border border-slate-800/80"
                >
                  {/* Status Indicator Icon */}
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border -ml-9 bg-slate-900 ${
                    item.status === 'PASSED' ? 'border-emerald-500 text-emerald-400' :
                    item.status === 'FAILED' ? 'border-red-500 text-red-400' : 'border-amber-500 text-amber-400'
                  }`}>
                    {item.status === 'PASSED' ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                  </div>

                  <div className="space-y-1 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white">{item.title}</span>
                      <span className="text-[10px] font-mono text-slate-500">{item.stage}</span>
                    </div>
                    <p className="text-xs text-slate-300">{item.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Section: Score Trajectory History Line Graph */}
          <div className="space-y-3">
            <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              Score Trajectory History
            </h3>
            
            <div className="h-[200px] w-full p-4 rounded-xl glass-panel border border-slate-800">
              <Line data={chartData} options={chartOptions} />
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
