# LendWise AI — Intelligent Loan Origination System

> A chatbot-first Loan Origination System (LOS) where a bank officer onboards a customer's loan in plain language, gets an **instant eligibility verdict from a zero-LLM rules engine**, and walks the customer through a guided **in-chat application journey** — consent, KYC, OTP, Account Aggregator, document upload, video KYC, e-Sign and disbursement — all without leaving the conversation.

<p align="left">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-14-black?logo=next.js" />
  <img alt="React" src="https://img.shields.io/badge/React-18-149eca?logo=react" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind-3-38bdf8?logo=tailwindcss" />
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-Auth%20%26%20DB-3ecf8e?logo=supabase" />
  <img alt="Vercel AI SDK" src="https://img.shields.io/badge/Vercel%20AI%20SDK-multi--provider-black" />
</p>

---

## ✨ Why it's different

Most "AI loan apps" send every message to an LLM and wait. LendWise inverts that:

- **Decisions are deterministic and instant.** Parsing, the guided workflow, and the Business Rules Engine run with **zero LLM dependency** — eligibility, EMI, FOIR and the final verdict are computed in milliseconds and are fully reproducible.
- **The LLM is a presentation layer, not a decision-maker.** It is used only to (a) narrate a finished decision in plain English and (b) answer free-form officer questions.
- **The chat collects real inputs.** Structured mini-forms ("asset screens") render *inside* the conversation to capture OTPs, documents, bank data and signatures — bridging the gap between a friendly chat and a compliant application.

---

## 🚀 Key features

| Area | What you get |
|------|--------------|
| 💬 **Conversational onboarding** | Type everything at once ("Om Mishra, salary ₹50k, personal loan ₹1 lakh, 24 months, salaried") or answer step by step. Web Speech API voice input included. |
| ⚡ **Zero-LLM rules engine** | Per-product credit policies (Personal / Home / Auto), 6 rules (income, amount range, eligible amount, tenure, FOIR, credit score), EMI math, and an APPROVED / REFER / DECLINED / INCOMPLETE verdict with a 0–100 score. |
| 🧩 **In-chat asset screens** | A 9-step application journey rendered as inline mini-forms (see below). |
| 🛠️ **Setup wizard** | One screen to configure AI models, loan-product thresholds, API connectors and branding/consent text. |
| 🤖 **Multi-provider AI** | Google Gemini, OpenAI, OpenRouter, Anthropic and local **Ollama** — configurable per browser, with a one-click connection test. |
| 📚 **Editable credit policies** | Markdown policy library with an in-app browser/editor. |
| 🔐 **Supabase auth** | Email/password auth, session refresh middleware, and per-user application history. |
| 🌗 **Polished UI** | Next.js 14 App Router, Tailwind, Radix UI primitives, light/dark theme. |

---

## 🧭 The in-chat application journey

Once the rules engine returns a positive verdict, the chat automatically guides the customer through nine structured screens (saved as reusable assets in [`src/components/assets/`](src/components/assets)):

```
Offer → Consent → KYC → OTP → Account Aggregator → Document Upload → Video KYC → e-Sign & e-Mandate → Disbursement
```

Each screen is a self-contained card that collects input, calls a backend, and advances the journey. Completed screens collapse into a compact "Completed" badge so the conversation stays readable.

> **Demo note:** the asset-screen backends are simulated ([`/api/assets`](src/app/api/assets/route.ts)). The demo OTP is **`123456`**, and the KYC step expects a PAN in `ABCDE1234F` format.

---

## 🏗️ Architecture

```
                ┌────────────────────────── UI (Next.js App Router) ──────────────────────────┐
                │  MainDashboard → Sidebar │ ChatArea │ StructuredForm │ PolicyManager │ Setup │
                └───────────────┬───────────────────────────────────────────────┬─────────────┘
                                │ /api/chat (parse | narrate | question)         │ /api/assets, /api/policies
                ┌───────────────▼───────────────┐                   ┌────────────▼───────────────┐
                │   DOMAIN (zero-LLM, instant)   │                   │  Mock service backends      │
                │  loan-parser · workflow-engine │                   │  OTP · AA · upload · e-Sign │
                │  bre-engine (decision authority)│                  └─────────────────────────────┘
                └────────────────────────────────┘
                                │ LLM only for narrate / Q&A
                ┌───────────────▼───────────────┐
                │  Vercel AI SDK → Gemini /      │
                │  OpenAI / OpenRouter / Ollama  │
                └────────────────────────────────┘
```

**The deterministic core** (`src/lib/`):
- `loan-parser.ts` — regex/keyword extraction of every loan field; defines the shared `ParsedLoanData` contract.
- `workflow-engine.ts` — guided-onboarding state machine (what to ask next, progress, smart-skip).
- `bre-engine.ts` — the Business Rules Engine; the authoritative decision-maker.

A full **knowledge-graph wiki** of the codebase lives in [`wiki/`](wiki) — 27 cross-linked pages plus an interactive [`graph.html`](wiki/graph.html). Start at [`wiki/_overview.md`](wiki/_overview.md).

---

## 🧱 Tech stack

- **Framework:** Next.js 14 (App Router, Server Actions), React 18, TypeScript 5
- **Styling:** Tailwind CSS, Radix UI, Lucide icons, `next-themes`
- **AI:** Vercel AI SDK (`ai`, `@ai-sdk/google`, `@ai-sdk/openai`) with Google / OpenAI / OpenRouter / Anthropic / Ollama
- **Backend & data:** Supabase (`@supabase/ssr`, `@supabase/supabase-js`) for auth + Postgres
- **Forms & validation:** React Hook Form + Zod

---

## ⚙️ Getting started

### 1. Prerequisites
- Node.js 18+
- A [Supabase](https://supabase.com) project (URL + anon key)
- At least one AI provider key (or a local [Ollama](https://ollama.com) install)

### 2. Install
```bash
git clone https://github.com/om24485-beep/lendwise-ai-los.git
cd lendwise-ai-los
npm install
```

### 3. Configure environment
Create `.env.local`:
```bash
# Supabase (required)
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# AI providers (optional — can also be set per-browser in the Setup screen)
GOOGLE_GENERATIVE_AI_API_KEY=...
OPENAI_API_KEY=...
OPENROUTER_API_KEY=...
ANTHROPIC_API_KEY=...
```

### 4. Run
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000), sign up, and start a loan in **Chat Mode**.

---

## 📁 Project structure

```
src/
├── app/
│   ├── api/
│   │   ├── chat/           # 3-mode endpoint: parse (no LLM) | narrate | question
│   │   ├── assets/         # mock backend for the in-chat asset screens
│   │   ├── policies/       # CRUD for markdown credit policies
│   │   ├── ocr/            # stub: document OCR
│   │   ├── orchestrator/   # stub: end-to-end decisioning
│   │   └── test-connection/# LLM provider connectivity test
│   ├── admin/              # configuration overview dashboard
│   ├── login/              # auth page + server actions
│   └── page.tsx            # auth-gated home
├── components/
│   ├── chat-area.tsx       # conversational UI + asset-journey driver
│   ├── setup-wizard.tsx    # tabbed configuration screen
│   ├── assets/             # 9 in-chat mini-form screens
│   ├── policy-manager.tsx  # credit-policy editor
│   ├── settings-panel.tsx  # AI provider/model config
│   └── ...
├── lib/
│   ├── loan-parser.ts      # field extraction (zero-LLM)
│   ├── workflow-engine.ts  # guided-onboarding state machine
│   ├── bre-engine.ts       # Business Rules Engine (decision authority)
│   └── asset-registry.ts   # asset journey definition + types
└── utils/supabase/         # browser / server / middleware clients
public/policies/            # markdown credit-policy library
wiki/                       # codebase knowledge-graph (27 pages + graph.html)
```

---

## 🔧 Configuration

Open **Setup** in the sidebar to configure everything in one place:

- **AI Models** — pick a provider/model, store an API key (or Ollama URL), and test the connection.
- **Loan Products** — adjust per-product eligibility thresholds (min income, credit score, base rate, max FOIR).
- **API Connectors** — manage external connector endpoints and enable/disable them.
- **Branding & Consent** — organisation name, logo, support email, and the default consent text.

---

## ⚠️ Demo & scope notes

This is a feature-rich reference implementation. A few flows are intentionally simulated so the app is fully demoable without external accounts:

- The asset-screen backends (`/api/assets`), OCR (`/api/ocr`) and the standalone orchestrator (`/api/orchestrator`) return **mock data**.
- The markdown credit policies are documentation; the live thresholds are defined in `bre-engine.ts`.
- LLM settings and Setup-wizard config are stored in the browser's `localStorage`.

---

## 📄 License

Released for demonstration and educational purposes.
