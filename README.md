# 🛡️ FINPATH: Zero Black-Box Fintech Safety Engine

**Protecting the Next Billion Users from Predatory Digital Lending & Scams.**

---

## 🚩 The Problem: The "Silent Epidemic" of Lending Scams

Digital lending has democratized credit, but it has also birthed a dark ecosystem of **unauthorized loan apps**. These predatory entities use:

- **Impersonation:** Mimicking trusted banks (SBI, ICICI, etc.) to lure victims.

- **Debt Traps:** Hidden fees and short tenures (< 15 days) that lead to spiraling debt.

- **Data Extortion:** Harvesting PII (Contacts, Photos) for harassment.

- **Black-Box Risk:** Consumers have no way to verify if an app is RBI-registered or a "clone."

## 🚀 The Solution: FINPATH

FINPATH is a **trust-verification layer** for the digital lending ecosystem. It empowers users with institutional-grade forensics and AI-driven risk transparency before they click "Apply."

### ✨ Key Innovation Pillars

1. **🔍 Smart Lender Registry & Impersonation Guard:** Uses fuzzy-logic matching (Fuse.js) to detect "Clone Apps" trying to pass off as verified banks.

1. **🕵️ Digital Forensics Engine:** Instant audit of URLs/Domains for SSL validity, domain age, and malware flags.

1. **🤖 AI Document Vision:** Analyzes loan agreements to extract hidden clauses and redacts sensitive PII to prevent data harvesting.

1. **📊 DTI Health Check:** A financial literacy tool that calculates Debt-to-Income ratios and warns users of potential debt traps.

1. **📡 Live Scam Radar:** A community-powered ticker that aggregates verified fraud reports into a real-time threat feed.

---

## 🛠️ Technical Architecture

### **Frontend: The Interactive Trust Center**

- **React 18 + TypeScript + Vite:** For a blazing-fast, type-safe user experience.

- **TailwindCSS:** Modern, responsive dark-mode UI designed for "Safety-First" UX.

- **Framer Motion & Lucide:** Smooth transitions and intuitive security iconography.

- **i18next:** Multi-language support (English & Hindi) to reach diverse demographics.

### **Backend: The Risk Intelligence Engine**

- **Node.js & Express:** Scalable REST API architecture.

- **Fuse.js:** High-performance client-side and server-side fuzzy search.

- **Scoring Engine:** A proprietary algorithm that weights domain forensics, document metadata, and community sentiment into a single **Trust Score**.

- **OTP Verification:** Secured community reporting using simulated OTP flows to ensure report integrity.

---

## 📈 Impact & Value Proposition

- **Consumer Protection:** Reduces the success rate of phishing and impersonation attacks.

- **Financial Literacy:** Educates users on sustainable borrowing through the DTI calculator.

- **Regulatory Alignment:** Helps bridge the gap between RBI/Regulatory guidelines and end-user awareness.

- **Data Privacy:** Localized PII redaction ensures user documents aren't exploited by predatory platforms.

---

## 🏗️ Getting Started

### Prerequisites

- Node.js (v18+)

- npm / pnpm

### Installation

1. **Clone the Repo**

   ```bash
   git clone https://github.com/Mohammad-Hassan027/FINPATH.git
   cd FINPATH
   ```

1. **Setup Backend**

   ```bash
   cd backend
   npm install
   npm start
   ```

1. **Setup Frontend**

   ```bash
   cd ../frontend
   npm install
   npm run dev
   ```

---

## 🛣️ Roadmap: The Future of FINPATH

- **[ ] Mobile SDK:** An "Anti-Scam" SDK for fintech apps to verify incoming loan links.

- **[ ] Blockchain Registry:** Moving the verified lender list to a decentralized ledger for immutable trust.

- **[ ] WhatsApp Bot Integration:** Bringing FINPATH forensics to the most used communication platform in India.

---

### 👥 The Team

Built with ❤️ for **Build $ Bank** to make the internet a safer place for financial inclusion.

---

*FINPATH: Because trust shouldn't be a black box.*
