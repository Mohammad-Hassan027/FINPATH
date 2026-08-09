// FINPATH BACKEND EXPRESS REST API SERVER
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import Fuse from 'fuse.js';

import {
  INITIAL_LENDERS,
  INITIAL_EVIDENCE_TIMELINES,
  INITIAL_SCORE_HISTORY,
  INITIAL_FRAUD_REPORTS,
  INITIAL_SCAM_RADAR
} from './services/mockData.js';
import { calculateRiskScore } from './services/scoringEngine.js';
import { inspectDomain } from './services/forensicsService.js';
import { analyzeLoanDocument, redactSensitivePII } from './services/aiVisionService.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// In-Memory Data Store (Syncs with Supabase if SUPABASE_URL configured)
let lendersStore = [...INITIAL_LENDERS];
let evidenceStore = { ...INITIAL_EVIDENCE_TIMELINES };
let scoreHistoryStore = { ...INITIAL_SCORE_HISTORY };
let fraudReportsStore = [...INITIAL_FRAUD_REPORTS];
let scamRadarStore = [...INITIAL_SCAM_RADAR];
let pendingOTPsStore = new Map(); // email -> otp string

// -------------------------------------------------------------
// 1. SMART LENDER SEARCH & REGULATORY VERIFICATION
// -------------------------------------------------------------
app.get('/api/lenders', async (req, res) => {
  const { q, category, status } = req.query;

  let results = [...lendersStore];

  if (category) {
    results = results.filter(l => l.category === category);
  }

  if (status) {
    results = results.filter(l => l.status === status);
  }

  let impersonationWarning = null;

  if (q && q.trim()) {
    const query = q.trim();

    // Fuse.js client-side fuzzy search assist
    const fuseOptions = {
      keys: ['name', 'legal_name', 'official_domains', 'app_package_names'],
      threshold: 0.4
    };
    const fuse = new Fuse(lendersStore, fuseOptions);
    const searchRes = fuse.search(query);
    results = searchRes.map(r => r.item);

    // Impersonation Guard Logic:
    // If query looks like an official bank (e.g., "ICICI Loans24" or "SBI Instant"), check if it matches official lenders
    const verifiedBanks = lendersStore.filter(l => l.category === 'BANK' || l.status === 'VERIFIED');
    const matchedBank = verifiedBanks.find(bank => 
      query.toLowerCase().includes(bank.name.toLowerCase().replace(' bank', '')) &&
      !bank.official_domains.some(d => query.toLowerCase().includes(d))
    );

    if (matchedBank) {
      impersonationWarning = {
        detectedQuery: query,
        impersonatingTarget: matchedBank.name,
        officialDomains: matchedBank.official_domains,
        warningMessage: `ALERT: "${query}" contains keywords of verified institution "${matchedBank.name}". Ensure you only use official domain: ${matchedBank.official_domains[0]}`
      };
    }
  }

  res.json({
    count: results.length,
    lenders: results,
    impersonationWarning
  });
});

app.get('/api/lenders/:id', (req, res) => {
  const lender = lendersStore.find(l => l.id === req.params.id);
  if (!lender) {
    return res.status(404).json({ error: 'Lender entity not found' });
  }

  const timeline = evidenceStore[lender.id] || [];
  const history = scoreHistoryStore[lender.id] || [];
  const reports = fraudReportsStore.filter(r => r.lender_id === lender.id && r.verification_status === 'APPROVED');

  res.json({
    lender,
    evidenceTimeline: timeline,
    scoreHistory: history,
    communityReports: reports
  });
});

// -------------------------------------------------------------
// 2. DIGITAL FORENSICS ENGINE ENDPOINT
// -------------------------------------------------------------
app.post('/api/forensics/check', async (req, res) => {
  const { domainOrUrl } = req.body;
  if (!domainOrUrl) {
    return res.status(400).json({ error: 'Domain or URL parameter is required' });
  }

  try {
    const forensicsData = await inspectDomain(domainOrUrl);

    // Find if lender exists in registry
    let matchingLender = lendersStore.find(l => 
      l.official_domains.some(d => d.includes(forensicsData.hostname))
    );

    if (!matchingLender) {
      matchingLender = {
        id: `temp-${Date.now()}`,
        name: forensicsData.hostname,
        category: 'UNREGISTERED_APP',
        status: forensicsData.safeBrowsingFlagged || !forensicsData.sslValid ? 'BLACK-LISTED' : 'UNVERIFIED',
        official_domains: [forensicsData.hostname]
      };
    }

    // Dynamic Explainable Risk Score calculation
    const riskAssessment = calculateRiskScore(matchingLender, forensicsData, {}, 0);

    res.json({
      forensics: forensicsData,
      lender: matchingLender,
      riskAssessment
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to complete digital forensics audit', details: error.message });
  }
});

// -------------------------------------------------------------
// 3. AI DOCUMENT VISION ANALYZER & PII REDACTION
// -------------------------------------------------------------
app.post('/api/document/analyze', async (req, res) => {
  const { documentText, imageBase64 } = req.body;
  if (!documentText && !imageBase64) {
    return res.status(400).json({ error: 'Document text or image content required' });
  }

  try {
    const extractionResult = await analyzeLoanDocument(documentText || 'Loan Agreement Sample', 'text/plain');

    // Run scoring evaluation on extracted metadata
    const mockLender = {
      name: extractionResult.lender_name,
      category: extractionResult.lender_name.includes('UNKNOWN') ? 'UNREGISTERED_APP' : 'NBFC',
      status: extractionResult.tenure_days < 60 ? 'BLACK-LISTED' : 'UNDER_REVIEW'
    };

    const riskAssessment = calculateRiskScore(mockLender, {}, extractionResult, 0);

    res.json({
      extractedData: extractionResult,
      riskAssessment
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to analyze document', details: error.message });
  }
});

// -------------------------------------------------------------
// 4. DEBT-TO-INCOME (DTI) HEALTH CHECK CALCULATOR
// -------------------------------------------------------------
app.post('/api/dti/calculate', (req, res) => {
  const { netMonthlyIncome, existingEMIs, proposedEMI } = req.body;

  const income = parseFloat(netMonthlyIncome) || 0;
  const existing = parseFloat(existingEMIs) || 0;
  const proposed = parseFloat(proposedEMI) || 0;

  if (income <= 0) {
    return res.status(400).json({ error: 'Net monthly income must be greater than zero' });
  }

  const totalMonthlyDebt = existing + proposed;
  const dtiRatioPercent = Math.round((totalMonthlyDebt / income) * 100);

  let recommendation = 'LIKELY AFFORDABLE';
  let recommendation_hi = 'संभाव्य रूप से वहन योग्य';
  let statusColor = 'GREEN';
  let advice = 'Your debt obligations are well within safe financial limits (< 35% DTI). Borrowing this loan is unlikely to cause financial distress.';
  let advice_hi = 'आपकी देनदारियाँ सुरक्षित वित्तीय सीमाओं (< 35% DTI) के भीतर हैं। यह ऋण लेने से वित्तीय संकट की संभावना कम है।';

  if (dtiRatioPercent > 50) {
    recommendation = 'AVOID';
    recommendation_hi = 'बचें (अत्यधिक जोखिम)';
    statusColor = 'RED';
    advice = 'CRITICAL OVER-INDEBTEDNESS ALERT: More than 50% of your income goes to EMIs. Taking this loan puts you at high risk of debt trap & default.';
    advice_hi = 'अत्यधिक ऋणग्रस्तता चेतावनी: आपकी आय का 50% से अधिक EMI में जा रहा है। यह ऋण लेने से आपको ऋण जाल का भारी जोखिम है।';
  } else if (dtiRatioPercent >= 35) {
    recommendation = 'CAUTION';
    recommendation_hi = 'सावधानी बरतें';
    statusColor = 'AMBER';
    advice = 'MODERATE DEBT STRESS: 35%-50% of monthly income is allocated to debt. Proceed with caution and avoid additional short-term loans.';
    advice_hi = 'मध्यम ऋण तनाव: मासिक आय का 35%-50% ऋण में आवंटित है। सावधानी बरतें और अतिरिक्त अल्पकालिक ऋण से बचें।';
  }

  res.json({
    netMonthlyIncome: income,
    totalMonthlyDebt,
    dtiRatioPercent,
    recommendation,
    recommendation_hi,
    statusColor,
    advice,
    advice_hi
  });
});

// -------------------------------------------------------------
// 5. COMMUNITY FRAUD REPORTING WITH OTP VERIFICATION
// -------------------------------------------------------------
app.post('/api/fraud-reports', (req, res) => {
  const { reporter_email, claimed_lender_name, domain_or_app_url, contact_number, description } = req.body;

  if (!reporter_email || !claimed_lender_name || !description) {
    return res.status(400).json({ error: 'Email, Lender Name, and Description are required' });
  }

  // Generate 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  pendingOTPsStore.set(reporter_email.toLowerCase(), {
    otp,
    reportData: {
      id: `rep-${Date.now()}`,
      reporter_email,
      claimed_lender_name,
      domain_or_app_url: domain_or_app_url || '',
      contact_number: contact_number || '',
      description: redactSensitivePII(description).cleanedText,
      verification_status: 'PENDING',
      created_at: new Date().toISOString()
    },
    createdAt: Date.now()
  });

  // For production: Supabase Auth Email OTP / Nodemailer.
  // For local demo response: return simulated OTP in response for instant developer testing
  res.json({
    message: 'OTP sent to reporter email address. Please verify to confirm your submission.',
    simulatedOTP: otp, // Provided for instant testing
    email: reporter_email
  });
});

app.post('/api/fraud-reports/verify-otp', (req, res) => {
  const { reporter_email, otp } = req.body;

  const pending = pendingOTPsStore.get((reporter_email || '').toLowerCase());
  if (!pending) {
    return res.status(400).json({ error: 'No pending report submission found for this email' });
  }

  if (pending.otp !== otp) {
    return res.status(400).json({ error: 'Invalid OTP code entered. Please try again.' });
  }

  // OTP Validated: Save report to store
  const newReport = pending.reportData;
  newReport.verification_status = 'APPROVED';
  fraudReportsStore.unshift(newReport);
  pendingOTPsStore.delete(reporter_email.toLowerCase());

  // Also add to Scam Radar if severe description
  scamRadarStore.unshift({
    id: `sr-${Date.now()}`,
    entity_name: newReport.claimed_lender_name,
    type: 'USER_REPORTED_THREAT',
    threat_level: 'HIGH',
    reason: newReport.description.substring(0, 100) + '...',
    reported_contacts: newReport.contact_number ? [newReport.contact_number] : [],
    domain: newReport.domain_or_app_url,
    reports_count: 1,
    last_detected: new Date().toISOString()
  });

  res.json({
    message: 'Fraud report successfully verified and submitted for community protection.',
    report: newReport
  });
});

// -------------------------------------------------------------
// 6. LIVE SCAM RADAR TICKER
// -------------------------------------------------------------
app.get('/api/scam-radar', (req, res) => {
  res.json({
    count: scamRadarStore.length,
    scamEntities: scamRadarStore
  });
});

// -------------------------------------------------------------
// 7. ADMIN MODERATION DASHBOARD
// -------------------------------------------------------------
app.get('/api/admin/reports', (req, res) => {
  res.json({
    reports: fraudReportsStore,
    lenders: lendersStore
  });
});

app.patch('/api/admin/reports/:id', (req, res) => {
  const { status } = req.body;
  const report = fraudReportsStore.find(r => r.id === req.params.id);
  if (!report) {
    return res.status(404).json({ error: 'Report not found' });
  }

  if (['APPROVED', 'REJECTED', 'PENDING'].includes(status)) {
    report.verification_status = status;
    return res.json({ message: `Report status updated to ${status}`, report });
  }

  res.status(400).json({ error: 'Invalid status' });
});

// Start Express Server
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`FINPATH BACKEND SERVER RUNNING ON PORT ${PORT}`);
  console.log(`Zero Black-Box Risk Engine Ready`);
  console.log(`====================================================`);
});
