import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Activity, ShieldAlert, AlertTriangle, PhoneCall, Globe, Users, ExternalLink, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

export function ScamRadar() {
  const { t } = useTranslation();
  const [scamEntities, setScamEntities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchScamRadar = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/scam-radar');
      const data = await res.json();
      setScamEntities(data.scamEntities || []);
    } catch (e) {
      // Fallback seed scam data
      setScamEntities([
        {
          id: 'sr-001',
          entity_name: 'ICICI Loans24 Instant',
          type: 'IMPERSONATOR_APP',
          threat_level: 'HIGH',
          reason: 'Impersonates ICICI Bank trademark; Demands Rs 2,500 advance fee via UPI before disbursal.',
          reported_contacts: ['+91 98765 43210', '+91 98765 43211'],
          domain: 'iciciloans24-quick.online',
          reports_count: 18,
          last_detected: '2026-08-09T02:15:00Z'
        },
        {
          id: 'sr-002',
          entity_name: 'Cash Star 7-Day Loan',
          type: 'PREDATORY_APKS',
          threat_level: 'CRITICAL',
          reason: 'Illegal 7-day loan app scraping phone contact list and engaging in edited photo extortion.',
          reported_contacts: ['+91 91234 56789'],
          domain: 'cashstar7days.site',
          reports_count: 42,
          last_detected: '2026-08-08T19:40:00Z'
        },
        {
          id: 'sr-003',
          entity_name: 'Speed Credit Instant Wallet',
          type: 'UNREGISTERED_APP',
          threat_level: 'HIGH',
          reason: 'Fake loan sanction letters sent over WhatsApp with unauthorized RBI seal.',
          reported_contacts: ['+91 88990 11223'],
          domain: 'speedcredit-fast.site',
          reports_count: 11,
          last_detected: '2026-08-07T11:10:00Z'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScamRadar();
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div className="space-y-1 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-950/80 border border-red-500/30 text-red-400 text-xs font-bold font-mono">
            <Activity className="w-3.5 h-3.5 animate-pulse" />
            LIVE COMMUNITY THREAT AGGREGATOR
          </div>
          <h1 className="text-3xl font-black text-white">{t('scamRadar.title')}</h1>
          <p className="text-xs text-slate-400">High-risk fake loan apps and extortion phone numbers reported by users across India.</p>
        </div>

        <button
          onClick={fetchScamRadar}
          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-mono text-slate-300 flex items-center gap-2"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${loading ? 'animate-spin' : ''}`} />
          Refresh Radar Stream
        </button>
      </div>

      {/* Scam Cards Feed Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {scamEntities.map((entity, idx) => (
          <motion.div
            key={entity.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="glass-panel p-5 rounded-2xl border border-red-500/30 space-y-4 relative overflow-hidden bg-red-950/10"
          >
            {/* Top Threat Badge */}
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono bg-red-950 text-red-400 border border-red-500/50 flex items-center gap-1 uppercase">
                <AlertTriangle className="w-3 h-3 text-red-400 animate-pulse" />
                {entity.threat_level} THREAT
              </span>

              <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                <Users className="w-3 h-3 text-cyan-400" />
                {entity.reports_count} {t('scamRadar.reportsCount')}
              </span>
            </div>

            {/* Entity Name */}
            <div>
              <h3 className="text-lg font-black text-white">{entity.entity_name}</h3>
              <p className="text-xs text-red-300 font-mono mt-1">{entity.reason}</p>
            </div>

            {/* Reported Phone Numbers */}
            {entity.reported_contacts && entity.reported_contacts.length > 0 && (
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Reported Scam Contact Numbers:
                </span>
                <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
                  {entity.reported_contacts.map((num: string, i: number) => (
                    <span key={i} className="px-2 py-0.5 rounded bg-slate-900 text-red-300 border border-red-900/60 flex items-center gap-1">
                      <PhoneCall className="w-2.5 h-2.5 text-red-400" />
                      {num}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Domain Link */}
            {entity.domain && (
              <div className="pt-2 border-t border-slate-800 text-[11px] font-mono flex items-center justify-between text-slate-400">
                <span>Domain:</span>
                <span className="text-red-400 font-bold flex items-center gap-1">
                  {entity.domain}
                  <ExternalLink className="w-2.5 h-2.5" />
                </span>
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
