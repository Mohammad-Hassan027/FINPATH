import React, { useState, useEffect } from 'react';
import { ShieldCheck, CheckCircle, XCircle, AlertTriangle, Clock, RefreshCw, Lock } from 'lucide-react';
import { motion } from 'framer-motion';

export function AdminDashboard() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [adminRoleActive, setAdminRoleActive] = useState(true);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/admin/reports');
      const data = await res.json();
      setReports(data.reports || []);
    } catch (e) {
      // Fallback seed reports
      setReports([
        {
          id: 'rep-001',
          reporter_email: 'victim1@example.com',
          claimed_lender_name: 'ICICI Loans24 Instant',
          domain_or_app_url: 'iciciloans24-quick.online',
          contact_number: '+91 9876543210',
          description: 'App demanded Rs 2,500 file processing fee before disbursing Rs 50,000.',
          verification_status: 'APPROVED',
          created_at: '2026-07-25T10:15:00Z'
        },
        {
          id: 'rep-003',
          reporter_email: 'user_mumbai@example.com',
          claimed_lender_name: 'Fast Rupee Instant Credit',
          domain_or_app_url: 'fastrupee-money.top',
          contact_number: '+91 9988776655',
          description: 'Advertised 12% annual interest but charged 1% daily interest without showing Key Fact Statement.',
          verification_status: 'PENDING',
          created_at: '2026-08-08T09:30:00Z'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleUpdateStatus = async (reportId: string, status: 'APPROVED' | 'REJECTED') => {
    setReports(prev => prev.map(r => r.id === reportId ? { ...r, verification_status: status } : r));

    try {
      await fetch(`http://localhost:5000/api/admin/reports/${reportId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
    } catch (e) {
      // Handled in state
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div className="space-y-1 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/30 text-emerald-400 text-xs font-bold font-mono">
            <Lock className="w-3.5 h-3.5" />
            ADMIN ROLE MODERATION DASHBOARD (JWT ROLE: ADMIN)
          </div>
          <h1 className="text-3xl font-black text-white">Community Fraud Moderation</h1>
          <p className="text-xs text-slate-400">Review pending community reports, validate evidence, and toggle public threat warnings.</p>
        </div>

        <button
          onClick={fetchAdminData}
          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-mono text-slate-300 flex items-center gap-2"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${loading ? 'animate-spin' : ''}`} />
          Refresh Queue
        </button>
      </div>

      {/* Reports Moderation List */}
      <div className="space-y-4">
        {reports.map((report) => (
          <div
            key={report.id}
            className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
          >
            <div className="space-y-2 flex-1 font-sans">
              <div className="flex items-center gap-3">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono uppercase border ${
                  report.verification_status === 'APPROVED' ? 'bg-emerald-950 text-emerald-400 border-emerald-500/40' :
                  report.verification_status === 'REJECTED' ? 'bg-slate-900 text-slate-400 border-slate-700' :
                  'bg-amber-950 text-amber-400 border-amber-500/40 animate-pulse'
                }`}>
                  {report.verification_status}
                </span>

                <span className="text-xs font-bold text-white">{report.claimed_lender_name}</span>
                <span className="text-xs font-mono text-slate-400">By: {report.reporter_email}</span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                {report.description}
              </p>

              <div className="flex flex-wrap gap-4 text-[11px] font-mono text-slate-400">
                {report.domain_or_app_url && <span>Domain: <strong className="text-cyan-400">{report.domain_or_app_url}</strong></span>}
                {report.contact_number && <span>Contact: <strong className="text-red-400">{report.contact_number}</strong></span>}
                <span>Submitted: {new Date(report.created_at).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Admin Controls */}
            <div className="flex items-center gap-2 shrink-0">
              {report.verification_status === 'PENDING' && (
                <>
                  <button
                    onClick={() => handleUpdateStatus(report.id, 'APPROVED')}
                    className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold flex items-center gap-1.5 shadow-md"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    Approve
                  </button>

                  <button
                    onClick={() => handleUpdateStatus(report.id, 'REJECTED')}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold flex items-center gap-1.5 border border-slate-700"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Reject
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
