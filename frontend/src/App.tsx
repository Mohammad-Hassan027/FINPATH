import React, { useState, useEffect } from 'react';
import './i18n/config';

import { Navbar } from './components/Navbar';
import { LenderSearch } from './components/LenderSearch';
import type { Lender } from './components/LenderSearch';
import { LenderDetailModal } from './components/LenderDetailModal';
import { DigitalForensics } from './components/DigitalForensics';
import { DocumentAnalyzer } from './components/DocumentAnalyzer';
import { DTIHealthCalculator } from './components/DTIHealthCalculator';
import { ScamRadar } from './components/ScamRadar';
import { AdminDashboard } from './components/AdminDashboard';
import { SafetyAlertModal } from './components/SafetyAlertModal';
import { FraudReportModal } from './components/FraudReportModal';

import { INITIAL_LENDERS } from '../../backend/services/mockData.js';

export function App() {
  const [activeTab, setActiveTab] = useState<string>('search');
  const [lenders, setLenders] = useState<Lender[]>(INITIAL_LENDERS as any);
  const [selectedLender, setSelectedLender] = useState<Lender | null>(null);
  
  // Modals state
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);
  const [isSafetyAlertOpen, setIsSafetyAlertOpen] = useState<boolean>(false);
  const [alertLenderName, setAlertLenderName] = useState<string>('');

  useEffect(() => {
    // Fetch live lenders from backend REST API
    fetch('http://localhost:5000/api/lenders')
      .then(res => res.json())
      .then(data => {
        if (data.lenders && data.lenders.length > 0) {
          setLenders(data.lenders);
        }
      })
      .catch(() => {
        // Fallback to local dataset if server offline
      });
  }, []);

  const handleOpenSafetyAlert = (lenderName: string) => {
    setAlertLenderName(lenderName);
    setIsSafetyAlertOpen(true);
  };

  return (
    <div className="min-h-screen bg-fin-dark text-slate-100 flex flex-col font-sans">
      {/* Navigation Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenReportModal={() => setIsReportModalOpen(true)}
      />

      {/* Main Content View Container */}
      <main className="flex-1 pb-16">
        {activeTab === 'search' && (
          <LenderSearch
            lenders={lenders}
            onSelectLender={(lender) => setSelectedLender(lender)}
            onOpenSafetyAlert={handleOpenSafetyAlert}
          />
        )}

        {activeTab === 'forensics' && (
          <DigitalForensics />
        )}

        {activeTab === 'docAnalyzer' && (
          <DocumentAnalyzer />
        )}

        {activeTab === 'dti' && (
          <DTIHealthCalculator />
        )}

        {activeTab === 'scamRadar' && (
          <ScamRadar />
        )}

        {activeTab === 'admin' && (
          <AdminDashboard />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-6 text-center text-xs font-mono text-slate-500 space-y-1">
        <p>FinPath ("Verify Before You Borrow") — Explainable Financial Safety Platform</p>
        <p className="text-slate-600">Zero Black-Box Scoring Engine | Strict Zero-Storage PII Policy | Built for India</p>
      </footer>

      {/* Lender Detail Audit Modal Drawer */}
      <LenderDetailModal
        lender={selectedLender}
        onClose={() => setSelectedLender(null)}
      />

      {/* Pre-Transaction Safety Alert Modal */}
      <SafetyAlertModal
        isOpen={isSafetyAlertOpen}
        onClose={() => setIsSafetyAlertOpen(false)}
        lenderName={alertLenderName}
      />

      {/* Community Fraud Reporting Modal */}
      <FraudReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
      />
    </div>
  );
}

export default App;
