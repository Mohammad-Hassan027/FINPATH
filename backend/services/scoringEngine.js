// FINPATH EXPLAINABLE RISK SCORING ENGINE
// Mathematical Formula: Final Score = 100 - Delta_Regulatory - Delta_Forensics - Delta_Transparency - Delta_Community

export function calculateRiskScore(lender, forensics = {}, documentData = {}, fraudReportsCount = 0) {
  let score = 100;
  const deductions = [];
  const evidenceTimeline = [];

  // 1. REGULATORY DEDUCTIONS (Delta_Regulatory)
  let deltaRegulatory = 0;
  if (lender.category === 'UNREGISTERED_APP') {
    deltaRegulatory += 50;
    deductions.push({
      category: 'Regulatory',
      delta: -50,
      title: 'Unregistered Digital App Entity',
      title_hi: 'पंजीकृत डिजिटल ऐप संस्था नहीं है',
      reason: 'Entity is not registered with RBI or any recognized financial regulator.',
      reason_hi: 'संस्था आरबीआई या किसी मान्यता प्राप्त वित्तीय नियामक के साथ पंजीकृत नहीं है।'
    });
    evidenceTimeline.push({
      stage: 'REGISTRY_CHECK',
      status: 'FAILED',
      title: 'RBI Registry Verification Failed',
      description: 'Zero matching record found in RBI NBFC or Bank registries.'
    });
  } else if (lender.category === 'SUSPECTED_FRAUD') {
    deltaRegulatory += 70;
    deductions.push({
      category: 'Regulatory',
      delta: -70,
      title: 'Flagged Impersonation / Suspected Fraud Entity',
      title_hi: 'ब्रांड धोखाधड़ी / संदिग्ध ऐप',
      reason: 'Entity attempts to impersonate a legitimate bank or regulated institution.',
      reason_hi: 'यह ऐप किसी वैध बैंक या विनियमित संस्था का रूप धारण करने का प्रयास करता है।'
    });
    evidenceTimeline.push({
      stage: 'REGISTRY_CHECK',
      status: 'FAILED',
      title: 'Regulatory Warning Alert',
      description: 'Entity detected copying trademarked bank logos and legal names.'
    });
  } else if (lender.status === 'BLACK-LISTED') {
    deltaRegulatory += 60;
    deductions.push({
      category: 'Regulatory',
      delta: -60,
      title: 'Blacklisted Lender Status',
      title_hi: 'ब्लैकलिस्टेड ऋणदाता स्थिति',
      reason: 'Official warning or blacklisting issued by regulatory agencies.',
      reason_hi: 'नियामक एजेंसियों द्वारा आधिकारिक चेतावनी या ब्लैकलिस्ट जारी की गई।'
    });
  } else {
    evidenceTimeline.push({
      stage: 'REGISTRY_CHECK',
      status: 'PASSED',
      title: 'RBI Regulatory Compliance Verified',
      description: `Entity confirmed as ${lender.category} with active license (${lender.cin_or_registration_no || 'Verified'}).`
    });
  }

  // 2. FORENSICS DEDUCTIONS (Delta_Forensics)
  let deltaForensics = 0;
  if (forensics.domainAgeDays !== undefined && forensics.domainAgeDays < 90) {
    deltaForensics += 30;
    deductions.push({
      category: 'Forensics',
      delta: -30,
      title: 'Fresh / Recently Created Domain',
      title_hi: 'हाल ही में बनाया गया डोमेन',
      reason: `Domain was created only ${forensics.domainAgeDays} days ago (< 90 days), typical of ephemeral scam sites.`,
      reason_hi: `डोमेन केवल ${forensics.domainAgeDays} दिन पहले बनाया गया था, जो अल्पकालिक स्कैम साइटों का विशिष्ट लक्षण है।`
    });
    evidenceTimeline.push({
      stage: 'FORENSICS',
      status: 'WARNING',
      title: 'Domain Age Risk',
      description: `Domain is ${forensics.domainAgeDays} days old.`
    });
  }

  if (forensics.sslValid === false) {
    deltaForensics += 25;
    deductions.push({
      category: 'Forensics',
      delta: -25,
      title: 'Invalid or Self-Signed SSL Certificate',
      title_hi: 'अमान्य या असुरक्षित एसएसएल प्रमाणपत्र',
      reason: 'Domain lacks valid HTTPS encryption certificate, exposing user credentials.',
      reason_hi: 'डोमेन में वैध HTTPS एन्क्रिप्शन प्रमाणपत्र का अभाव है, जिससे उपयोगकर्ता क्रेडेंशियल खतरे में पड़ते हैं।'
    });
    evidenceTimeline.push({
      stage: 'FORENSICS',
      status: 'FAILED',
      title: 'SSL Security Inspection Failed',
      description: 'Host failed standard TLS validation.'
    });
  } else if (forensics.sslValid === true && deltaForensics === 0) {
    evidenceTimeline.push({
      stage: 'FORENSICS',
      status: 'PASSED',
      title: 'SSL & Domain Integrity Check Passed',
      description: 'Valid SSL certificate with trusted CA chain.'
    });
  }

  if (forensics.safeBrowsingFlagged) {
    deltaForensics += 40;
    deductions.push({
      category: 'Forensics',
      delta: -40,
      title: 'Google Safe Browsing Malicious Flag',
      title_hi: 'गूगल सेफ ब्राउज़िंग में दुर्भावनापूर्ण चिह्नित',
      reason: 'Domain is listed on global threat intelligence databases for phishing or malware distribution.',
      reason_hi: 'डोमेन फ़िशिंग या मैलवेयर वितरण के लिए वैश्विक खतरा डेटाबेस में सूचीबद्ध है।'
    });
    evidenceTimeline.push({
      stage: 'FORENSICS',
      status: 'FAILED',
      title: 'Threat Intelligence Alert',
      description: 'Flagged on Google Safe Browsing API v4.'
    });
  }

  // 3. TRANSPARENCY DEDUCTIONS (Delta_Transparency)
  let deltaTransparency = 0;
  if (documentData.has_key_fact_statement_kfs === false) {
    deltaTransparency += 25;
    deductions.push({
      category: 'Transparency',
      delta: -25,
      title: 'Missing RBI Mandatory Key Fact Statement (KFS)',
      title_hi: 'अनिवार्य मुख्य तथ्य कथन (KFS) गायब',
      reason: 'Lender does not provide a standard KFS detailing APR, fees, and repayment schedules upfront.',
      reason_hi: 'ऋणदाता अग्रिम रूप से APR, शुल्क और पुनर्भुगतान अनुसूचियों का विवरण देने वाला मानक KFS प्रदान नहीं करता है।'
    });
    evidenceTimeline.push({
      stage: 'TRANSPARENCY',
      status: 'WARNING',
      title: 'KFS Audit Violation',
      description: 'No explicit Key Fact Statement detected in agreement.'
    });
  }

  if (documentData.tenure_days && documentData.tenure_days < 60) {
    deltaTransparency += 30;
    deductions.push({
      category: 'Transparency',
      delta: -30,
      title: 'Predatory Short Tenure (< 60 Days)',
      title_hi: 'शोषणकारी लघु अवधि (< 60 दिन)',
      reason: `Loan tenure of ${documentData.tenure_days} days violates RBI Minimum 60-Day Tenure Mandate for digital loans.`,
      reason_hi: `${documentData.tenure_days} दिनों का लोन टेन्योर डिजिटल लोन के लिए RBI के न्यूनतम 60-दिवसीय मानदंड का उल्लंघन करता है।`
    });
    evidenceTimeline.push({
      stage: 'TRANSPARENCY',
      status: 'FAILED',
      title: 'Tenure Rule Violation',
      description: `Disclosed tenure is ${documentData.tenure_days} days (< 60 days).`
    });
  }

  if (documentData.hidden_fees_detected || (documentData.processing_fee && documentData.processing_fee > 10)) {
    deltaTransparency += 20;
    deductions.push({
      category: 'Transparency',
      delta: -20,
      title: 'Exorbitant Processing Fee / Hidden Charges',
      title_hi: 'अत्यधिक प्रसंस्करण शुल्क / छिपे हुए शुल्क',
      reason: 'Deducts excessive upfront charges from loan principal amount.',
      reason_hi: 'ऋण की मूल राशि से अत्यधिक अग्रिम शुल्क काटता है।'
    });
  }

  if (deltaTransparency === 0 && Object.keys(documentData).length > 0) {
    evidenceTimeline.push({
      stage: 'TRANSPARENCY',
      status: 'PASSED',
      title: 'Full Loan Terms Disclosed',
      description: 'Complies with RBI Digital Lending Transparency Rules.'
    });
  }

  // 4. COMMUNITY DEDUCTIONS (Delta_Community)
  let deltaCommunity = 0;
  if (fraudReportsCount > 0) {
    deltaCommunity = Math.min(40, fraudReportsCount * 10);
    deductions.push({
      category: 'Community',
      delta: -deltaCommunity,
      title: `Verified Community Fraud Complaints (${fraudReportsCount})`,
      title_hi: `सत्यापित समुदाय धोखाधड़ी की शिकायतें (${fraudReportsCount})`,
      reason: `${fraudReportsCount} independent victims filed complaints regarding advance fee demands or harassment.`,
      reason_hi: `${fraudReportsCount} स्वतंत्र पीड़ितों ने अग्रिम शुल्क मांग या उत्पीड़न के संबंध में शिकायतें दर्ज कीं।`
    });
    evidenceTimeline.push({
      stage: 'COMMUNITY',
      status: 'FAILED',
      title: 'Active Community Complaints',
      description: `${fraudReportsCount} verified report(s) logged in FinPath Scam Database.`
    });
  } else {
    evidenceTimeline.push({
      stage: 'COMMUNITY',
      status: 'PASSED',
      title: 'Zero Active Community Fraud Reports',
      description: 'No verified complaints lodged against this entity.'
    });
  }

  // Calculate final score bounded between 0 and 100
  const totalDeduction = deltaRegulatory + deltaForensics + deltaTransparency + deltaCommunity;
  score = Math.max(0, Math.min(100, 100 - totalDeduction));

  // Determine risk level category
  let riskLevel = 'SAFE'; // Green (>= 75)
  if (score < 45) {
    riskLevel = 'DANGER'; // Red (< 45)
  } else if (score < 75) {
    riskLevel = 'WARNING'; // Amber (45-74)
  }

  return {
    finalScore: score,
    riskLevel,
    deltas: {
      regulatory: deltaRegulatory,
      forensics: deltaForensics,
      transparency: deltaTransparency,
      community: deltaCommunity
    },
    deductions,
    evidenceTimeline
  };
}
