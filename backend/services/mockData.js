// FINPATH SEEDED MOCK DATABASE & ENTITY REGISTRY
// Contains RBI Registered Banks, Regulated NBFCs, and Flagged Predatory/Fraudulent Apps

export const INITIAL_LENDERS = [
  {
    id: "lender-001",
    name: "State Bank of India",
    legal_name: "State Bank of India Ltd",
    cin_or_registration_no: "BANK-RBI-SBI-001",
    category: "BANK",
    status: "VERIFIED",
    official_domains: ["sbi.co.in", "onlinesbi.sbi", "sbifastag.org"],
    app_package_names: ["com.sbi.lotusintouch", "com.sbi.yonobusiness"],
    overall_score: 98,
    created_at: "2026-01-10T10:00:00Z",
    updated_at: "2026-08-01T12:00:00Z"
  },
  {
    id: "lender-002",
    name: "HDFC Bank",
    legal_name: "HDFC Bank Limited",
    cin_or_registration_no: "BANK-RBI-HDFC-002",
    category: "BANK",
    status: "VERIFIED",
    official_domains: ["hdfcbank.com", "mycards.hdfcbank.com"],
    app_package_names: ["com.snapwork.hdfc", "com.hdfcbank.payzapp"],
    overall_score: 96,
    created_at: "2026-01-10T10:00:00Z",
    updated_at: "2026-08-01T12:00:00Z"
  },
  {
    id: "lender-003",
    name: "KrazyBee Services (KreditBee)",
    legal_name: "KrazyBee Services Private Limited",
    cin_or_registration_no: "N-14.03482",
    category: "NBFC",
    status: "VERIFIED",
    official_domains: ["kreditbee.in", "krazybee.com"],
    app_package_names: ["com.kreditbee.android"],
    overall_score: 88,
    created_at: "2026-02-15T09:00:00Z",
    updated_at: "2026-08-05T14:30:00Z"
  },
  {
    id: "lender-004",
    name: "Navi Finserv",
    legal_name: "Navi Finserv Limited",
    cin_or_registration_no: "N-02.00256",
    category: "NBFC",
    status: "VERIFIED",
    official_domains: ["navi.com"],
    app_package_names: ["com.navi.navihealth"],
    overall_score: 85,
    created_at: "2026-03-01T11:00:00Z",
    updated_at: "2026-08-02T16:00:00Z"
  },
  {
    id: "lender-005",
    name: "Bajaj Finance",
    legal_name: "Bajaj Finance Limited",
    cin_or_registration_no: "N-13.00496",
    category: "NBFC",
    status: "VERIFIED",
    official_domains: ["bajajfinserv.in", "bajajauto.com"],
    app_package_names: ["org.altruist.BajajFinserv"],
    overall_score: 92,
    created_at: "2026-01-15T08:00:00Z",
    updated_at: "2026-08-04T10:00:00Z"
  },
  {
    id: "lender-006",
    name: "ICICI Loans24 Instant",
    legal_name: "ICICI Loans24 Private Impersonator",
    cin_or_registration_no: "FAKE-889301-DUMMY",
    category: "SUSPECTED_FRAUD",
    status: "BLACK-LISTED",
    official_domains: ["iciciloans24-quick.online", "icici-fastcredit.xyz"],
    app_package_names: ["com.iciciloans24.apk"],
    overall_score: 12,
    created_at: "2026-07-20T14:22:00Z",
    updated_at: "2026-08-08T09:12:00Z"
  },
  {
    id: "lender-007",
    name: "Cash Star Loan 7 Days",
    legal_name: "Unregistered Offshore App entity",
    cin_or_registration_no: "NONE-UNREGISTERED",
    category: "UNREGISTERED_APP",
    status: "BLACK-LISTED",
    official_domains: ["cashstar7days.site", "starloan-quick.cc"],
    app_package_names: ["com.cashstar.loan7"],
    overall_score: 8,
    created_at: "2026-07-15T18:00:00Z",
    updated_at: "2026-08-09T08:00:00Z"
  },
  {
    id: "lender-008",
    name: "Fast Rupee Instant Credit",
    legal_name: "Unknown Global Shell Ltd",
    cin_or_registration_no: "NONE-UNREGISTERED-882",
    category: "UNREGISTERED_APP",
    status: "UNDER_REVIEW",
    official_domains: ["fastrupee-money.top"],
    app_package_names: ["com.fastrupee.express"],
    overall_score: 34,
    created_at: "2026-08-01T12:00:00Z",
    updated_at: "2026-08-08T11:00:00Z"
  }
];

export const INITIAL_EVIDENCE_TIMELINES = {
  "lender-001": [
    {
      id: "ev-101",
      stage: "REGISTRY_CHECK",
      status: "PASSED",
      title: "RBI Schedule Commercial Bank Verification",
      description: "Directly verified against RBI Master Directory of Scheduled Commercial Banks.",
      metadata: { rbi_code: "SBI-001", status: "Active" },
      created_at: "2026-01-10T10:00:00Z"
    },
    {
      id: "ev-102",
      stage: "FORENSICS",
      status: "PASSED",
      title: "EV SSL Certificate & Enterprise Domain Audit",
      description: "Domain domain sbi.co.in registered in 1996 (10,000+ days old). Valid RSA 2048 EV Cert.",
      metadata: { ssl_issuer: "DigiCert", domain_age_years: 30 },
      created_at: "2026-01-10T10:05:00Z"
    },
    {
      id: "ev-103",
      stage: "TRANSPARENCY",
      status: "PASSED",
      title: "Standard Key Fact Statement (KFS) Compliance",
      description: "Provides explicit KFS, standard interest disclosure, zero hidden upfront processing fee.",
      metadata: { apr_transparent: true, kfs_found: true },
      created_at: "2026-01-10T10:10:00Z"
    }
  ],
  "lender-003": [
    {
      id: "ev-301",
      stage: "REGISTRY_CHECK",
      status: "PASSED",
      title: "RBI Registered NBFC-ND-SI Check",
      description: "Verified CIN N-14.03482 registered under KrazyBee Services Private Limited.",
      metadata: { rbi_nbfc_code: "N-14.03482", registered_name: "KrazyBee Services Pvt Ltd" },
      created_at: "2026-02-15T09:00:00Z"
    },
    {
      id: "ev-302",
      stage: "FORENSICS",
      status: "PASSED",
      title: "Domain Security & Google Safe Browsing",
      description: "Domain kreditbee.in verified active with clean threat reputation score.",
      metadata: { age_days: 2800, safe_browsing: "CLEAN" },
      created_at: "2026-02-15T09:10:00Z"
    },
    {
      id: "ev-303",
      stage: "TRANSPARENCY",
      status: "PASSED",
      title: "Explicit Loan Tenure Disclosures",
      description: "Tenures options comply with RBI Digital Lending Guidelines (min 60 days).",
      metadata: { min_tenure_days: 90 },
      created_at: "2026-02-15T09:20:00Z"
    }
  ],
  "lender-006": [
    {
      id: "ev-601",
      stage: "REGISTRY_CHECK",
      status: "FAILED",
      title: "Impersonation Warning — Unregistered Entity",
      description: "Uses ICICI Bank logo and branding without authorization. Not listed in RBI directory.",
      metadata: { impersonating: "ICICI Bank", match_score: 94 },
      created_at: "2026-07-20T14:22:00Z"
    },
    {
      id: "ev-602",
      stage: "FORENSICS",
      status: "FAILED",
      title: "Fresh Domain & Suspicious Host (.online TLD)",
      description: "Domain registered only 12 days ago via privacy shield proxy. Self-signed SSL certificate.",
      metadata: { domain_age_days: 12, ssl_valid: false },
      created_at: "2026-07-20T14:25:00Z"
    },
    {
      id: "ev-603",
      stage: "COMMUNITY",
      status: "FAILED",
      title: "Multiple Upfront Fee Scam Complaints",
      description: "Community users reported demands for Rs 2,500 'processing fee' before disbursal.",
      metadata: { report_count: 18, risk_level: "EXTREME" },
      created_at: "2026-07-25T11:00:00Z"
    }
  ],
  "lender-007": [
    {
      id: "ev-701",
      stage: "REGISTRY_CHECK",
      status: "FAILED",
      title: "Unregistered Illegal Loan App",
      description: "Zero RBI NBFC registration. Distributes via APK side-loading and phishing links.",
      metadata: { distribution: "APK Sideload", rbi_status: "UNREGISTERED" },
      created_at: "2026-07-15T18:00:00Z"
    },
    {
      id: "ev-702",
      stage: "TRANSPARENCY",
      status: "FAILED",
      title: "Predatory 7-Day Tenure & High Interest",
      description: "Forces repayment in 7 days with 45% upfront fee deduction. Violates Digital Lending rules.",
      metadata: { tenure_days: 7, upfront_fee_percent: 45 },
      created_at: "2026-07-15T18:10:00Z"
    },
    {
      id: "ev-703",
      stage: "COMMUNITY",
      status: "FAILED",
      title: "Aggressive Harassment & Contact List Scrape",
      description: "Scrapes contacts upon install to send threatening extortion messages to relatives.",
      metadata: { abuse_type: "Extortion / Harassment", verified_victims: 42 },
      created_at: "2026-07-20T09:00:00Z"
    }
  ]
};

export const INITIAL_SCORE_HISTORY = {
  "lender-001": [
    { id: "sh-101", score: 98, delta: 0, reason: "Initial verification as Scheduled Bank", created_at: "2026-01-10T10:00:00Z" },
    { id: "sh-102", score: 98, delta: 0, reason: "Annual digital audit check passed", created_at: "2026-08-01T12:00:00Z" }
  ],
  "lender-003": [
    { id: "sh-301", score: 90, delta: 0, reason: "NBFC certification verified", created_at: "2026-02-15T09:00:00Z" },
    { id: "sh-302", score: 88, delta: -2, reason: "Minor user transparency feedback logged", created_at: "2026-08-05T14:30:00Z" }
  ],
  "lender-006": [
    { id: "sh-601", score: 40, delta: -60, reason: "Impersonation flag detected on name & domain", created_at: "2026-07-20T14:22:00Z" },
    { id: "sh-602", score: 12, delta: -28, reason: "Verified community fraud reports for upfront payment extortion", created_at: "2026-07-25T11:00:00Z" }
  ],
  "lender-007": [
    { id: "sh-701", score: 20, delta: -80, reason: "Unregistered 7-day loan app identified", created_at: "2026-07-15T18:00:00Z" },
    { id: "sh-702", score: 8, delta: -12, reason: "Mass contact scraping and blackmail reports confirmed", created_at: "2026-07-20T09:00:00Z" }
  ]
};

export const INITIAL_FRAUD_REPORTS = [
  {
    id: "rep-001",
    reporter_email: "victim1@example.com",
    lender_id: "lender-006",
    claimed_lender_name: "ICICI Loans24 Instant",
    domain_or_app_url: "iciciloans24-quick.online",
    contact_number: "+91 9876543210",
    description: "App demanded Rs 2,500 file processing fee before disbursing Rs 50,000. When I paid, they stopped responding and sent threatening WhatsApp messages.",
    evidence_urls: ["https://example.com/payment_screenshot.png"],
    verification_status: "APPROVED",
    created_at: "2026-07-25T10:15:00Z"
  },
  {
    id: "rep-002",
    reporter_email: "gigworker_delhi@example.com",
    lender_id: "lender-007",
    claimed_lender_name: "Cash Star Loan 7 Days",
    domain_or_app_url: "cashstar7days.site",
    contact_number: "+91 9123456789",
    description: "App deducted 45% upfront fee. After 6 days, agents began calling my entire phone contact list calling me a defaulter with edited photos.",
    evidence_urls: ["https://example.com/chat_proof.png"],
    verification_status: "APPROVED",
    created_at: "2026-07-28T14:50:00Z"
  },
  {
    id: "rep-003",
    reporter_email: "user_mumbai@example.com",
    lender_id: "lender-008",
    claimed_lender_name: "Fast Rupee Instant Credit",
    domain_or_app_url: "fastrupee-money.top",
    contact_number: "+91 9988776655",
    description: "Advertised 12% annual interest but charged 1% daily interest and auto-debited account without showing Key Fact Statement.",
    evidence_urls: [],
    verification_status: "PENDING",
    created_at: "2026-08-08T09:30:00Z"
  }
];

export const INITIAL_SCAM_RADAR = [
  {
    id: "sr-001",
    entity_name: "ICICI Loans24 Instant",
    type: "IMPERSONATOR_APP",
    threat_level: "HIGH",
    reason: "Impersonates ICICI Bank; Demands Rs 2,500 advance fee via UPI.",
    reported_contacts: ["+91 98765 43210", "+91 98765 43211"],
    domain: "iciciloans24-quick.online",
    reports_count: 18,
    last_detected: "2026-08-09T02:15:00Z"
  },
  {
    id: "sr-002",
    entity_name: "Cash Star 7-Day Loan",
    type: "PREDATORY_APKS",
    threat_level: "CRITICAL",
    reason: "Illegal 7-day loan app scraping phone contacts and engaging in photo manipulation extortion.",
    reported_contacts: ["+91 91234 56789", "+91 91234 56790"],
    domain: "cashstar7days.site",
    reports_count: 42,
    last_detected: "2026-08-08T19:40:00Z"
  },
  {
    id: "sr-003",
    entity_name: "Speed Credit Instant Wallet",
    type: "UNREGISTERED_APP",
    threat_level: "HIGH",
    reason: "Fake loan sanction letters sent over WhatsApp with unauthorized RBI seal.",
    reported_contacts: ["+91 88990 11223"],
    domain: "speedcredit-fast.site",
    reports_count: 11,
    last_detected: "2026-08-07T11:10:00Z"
  }
];
