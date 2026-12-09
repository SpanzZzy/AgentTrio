# Agent Trio — AI Event Planner

**Three minds. One plan. Nothing overlooked.**

Agent Trio is a full-stack AI event planning web application built with Next.js (App Router), TypeScript, and Tailwind CSS. It coordinates three specialised AI agents to produce verified event schedules, mathematically consistent budgets, interactive checklists, and independent risk reviews:

1. **Mastermind:** Analyses event type, date, budget, and guest count; identifies assumptions; and produces a prioritized task breakdown.
2. **Workhorse:** Turns tasks into a chronological schedule, capped budget breakdown, and phased checklist.
3. **Devil's Advocate:** Audits timings, budget math, and missing logistics—triggering up to two revision rounds before approval.

---

## Key Features

- **Cosign-Inspired Dark & Light Themes:** Default dark mode (`#0F1012` / `#F2B880`) and matching warm light mode (`#F5F2EC` / `#A65E32`) with a zero-flash theme loader, system preference detection, and `localStorage` persistence.
- **Three Execution Modes:**
  - **Application-Managed NVIDIA AI:** Server-side `fetch()` to `https://integrate.api.nvidia.com/v1/chat/completions` (`nvidia/nemotron-3.5-lightning-30b-a3b` by default), keeping `NVIDIA_API_KEY` strictly on the server.
  - **Personal API Key (BYOK):** Browser-only modal ("Use your own API key"). Keeps your key in session memory only, never stores it in browser storage, and never sends it to the Agent Trio backend. *(Note: Direct browser requests require NVIDIA to permit CORS; if blocked by browser CORS, Agent Trio reports the block honestly without proxying your key.)*
  - **Demo Mode:** Deterministic local 3-agent orchestration with fallback JSON templates when no API key is configured.
- **Hybrid Validation:** Deterministic audits enforce non-overlapping chronological schedules, `totalAllocated <= totalBudget`, and honest warnings when per-guest budgets are tight.
- **Real-Time Progress & Elapsed Timer:** Application-level SSE updates with a live elapsed-time counter.
- **Settings, Privacy & Terms:** Lightweight Settings modal plus dedicated `/privacy` and `/terms` pages.

---

## Getting Started

```bash
npm install
cp .env.example .env.local
```

Optionally configure `.env.local` for server-side NVIDIA AI:

```env
NVIDIA_API_KEY=your_nvidia_api_key_here
NVIDIA_MODEL=nvidia/nemotron-3.5-lightning-30b-a3b
```

Run the development server:

```bash
npm run dev
```

---

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Production build
- `npm run start` — Production server
- `npm run lint` — ESLint checks
- `npm test` — Automated unit, template, security & BYOK tests
