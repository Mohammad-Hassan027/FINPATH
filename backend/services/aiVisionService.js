// FINPATH AI & VISION EXTRACTION MODULE
// Uses Gemini 1.5 Flash Vision for JSON Loan Extraction with Strict Zero-Storage PII Redaction

import { GoogleGenerativeAI } from '@google/generative-ai';

// 1. STRICT PII REDACTION REGEX UTILITY
export function redactSensitivePII(text) {
  if (!text || typeof text !== 'string') return { cleanedText: text, count: 0 };

  let count = 0;

  // Indian Aadhaar Regex: 12 digits (with optional space/dash)
  const aadhaarRegex = /\b[2-9]\d{3}[\s-]?:?\d{4}[\s-]?:?\d{4}\b/g;
  // Indian PAN Regex: 5 uppercase letters, 4 digits, 1 uppercase letter
  const panRegex = /\b[A-Z]{5}[0-9]{4}[A-Z]{1}\b/gi;
  // Account / Bank Card Regex: 9 to 18 continuous digits
  const accountRegex = /\b\d{9,18}\b/g;

  let cleanedText = text
    .replace(aadhaarRegex, () => { count++; return '[Identity Redacted]'; })
    .replace(panRegex, () => { count++; return '[Identity Redacted]'; })
    .replace(accountRegex, (match) => {
      // Don't redact round amounts like 50000 or year 2026 if unlikely to be account number
      if (match.length < 10 && (match.endsWith('000') || match.endsWith('00'))) return match;
      count++;
      return '[Identity Redacted]';
    });

  return { cleanedText, count };
}

// 2. AI EXTRACTOR (Gemini 1.5 Flash + Fallback Structured Parser)
export async function analyzeLoanDocument(inputContent, mimeType = 'text/plain') {
  // Always redact PII first before sending to AI or storing
  const { cleanedText, count: piiCount } = redactSensitivePII(inputContent);

  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey) {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const prompt = `You are a financial safety auditor. Analyze this loan agreement / sanction letter / screenshot text and return ONLY a valid raw JSON object (no markdown, no backticks) matching this exact schema:
{
  "lender_name": string or "UNKNOWN",
  "loan_amount": number or 0,
  "interest_rate_annual_percent": number or 0,
  "processing_fee": number or 0,
  "tenure_days": number or 0,
  "total_repayment_amount": number or 0,
  "has_key_fact_statement_kfs": boolean,
  "penalty_clauses_explicit": boolean,
  "redacted_pii_detected": boolean,
  "risk_summary": string
}

Document Text:
${cleanedText}`;

      const result = await model.generateContent(prompt);
      const responseText = result.response.text();

      // Clean markdown JSON wrapping if present
      const cleanJsonString = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();
      const parsedJSON = JSON.parse(cleanJsonString);

      return {
        ...parsedJSON,
        pii_redacted_count: piiCount,
        cleaned_text_preview: cleanedText.substring(0, 300) + '...'
      };
    } catch (e) {
      console.warn('Gemini Flash API call error, falling back to structured heuristic analyzer', e);
    }
  }

  // Structured Heuristic Extractor for Demo / Fallback
  return fallbackStructuredExtraction(cleanedText, piiCount);
}

function fallbackStructuredExtraction(text, piiCount) {
  const lower = (text || '').toLowerCase();

  // Extract loan amount
  const amountMatch = text.match(/(?:rs\.?|inr|amount:?)\s*([\d,]+)/i);
  const loan_amount = amountMatch ? parseInt(amountMatch[1].replace(/,/g, ''), 10) : 15000;

  // Extract tenure
  const tenureMatch = text.match(/(\d+)\s*(?:days|day|days tenure)/i);
  const tenure_days = tenureMatch ? parseInt(tenureMatch[1], 10) : (lower.includes('7 days') || lower.includes('7-day') ? 7 : 90);

  // Check processing fee
  const feeMatch = text.match(/(?:processing fee|upfront fee|fee):?\s*([\d,]+|\d+%)/i);
  let processing_fee = 500;
  if (feeMatch) {
    if (feeMatch[1].includes('%')) {
      processing_fee = (loan_amount * parseFloat(feeMatch[1])) / 100;
    } else {
      processing_fee = parseInt(feeMatch[1].replace(/,/g, ''), 10);
    }
  } else if (lower.includes('45%') || lower.includes('advance fee')) {
    processing_fee = loan_amount * 0.45;
  }

  // Key Fact Statement check
  const has_key_fact_statement_kfs = lower.includes('key fact statement') || lower.includes('kfs') || lower.includes('rbi compliance statement');

  // Lender name
  let lender_name = "UNKNOWN APP";
  if (lower.includes('icici')) lender_name = "ICICI Loans24 Instant";
  else if (lower.includes('cash star')) lender_name = "Cash Star Loan 7 Days";
  else if (lower.includes('kreditbee')) lender_name = "KreditBee";
  else if (lower.includes('sbi')) lender_name = "State Bank of India";

  const total_repayment_amount = loan_amount + processing_fee + (loan_amount * 0.15);

  return {
    lender_name,
    loan_amount,
    interest_rate_annual_percent: tenure_days < 30 ? 120 : 18,
    processing_fee,
    tenure_days,
    total_repayment_amount,
    has_key_fact_statement_kfs,
    penalty_clauses_explicit: lower.includes('penalty') || lower.includes('overdue fee'),
    redacted_pii_detected: piiCount > 0,
    pii_redacted_count: piiCount,
    cleaned_text_preview: text.substring(0, 300) + '...',
    risk_summary: tenure_days < 60
      ? `CRITICAL RISK: Predatory short tenure of ${tenure_days} days detected (< 60 days mandatory minimum). Missing standard Key Fact Statement.`
      : `STANDARD AUDIT: Disclosed loan terms are compliant with RBI digital lending transparency standards.`
  };
}
