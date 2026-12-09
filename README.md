<div align="center">

# 🤖 Agent Trio

### Three minds. One plan. Nothing overlooked.

An AI-powered event planner where three specialised AI agents collaborate to plan, execute, and review events, turning basic requirements into structured, actionable event plans.

<p align="center">
  <a href="https://agent-trio-gamma.vercel.app/"><strong>🌐 Live Demo</strong></a> ·
  <a href="https://github.com/SpanzZzy/AgentTrio"><strong>💻 GitHub Repository</strong></a>
</p>

<p align="center">
  <a href="https://nextjs.org/"><img src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js" /></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" /></a>
  <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" /></a>
  <a href="https://build.nvidia.com/"><img src="https://img.shields.io/badge/NVIDIA_AI-76B900?style=for-the-badge&logo=nvidia&logoColor=white" alt="NVIDIA AI" /></a>
  <a href="https://vercel.com/"><img src="https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel" /></a>
  <a href="https://zod.dev/"><img src="https://img.shields.io/badge/Zod-3E67B1?style=for-the-badge&logo=zod&logoColor=white" alt="Zod" /></a>
</p>

</div>

---

## 🗺️ Project Navigation

| Section | Explore |
| :--- | :--- |
| [🧠 How It Works](#-how-it-works) | Three-agent architecture |
| [✨ Features](#-features) | Application capabilities |
| [📸 Screenshots](#-screenshots) | Live UI previews (Dark, Light, Dashboard & Mobile) |
| [🛠️ Tech Stack](#️-tech-stack) | Technologies and tools |
| [⚡ Getting Started](#-getting-started) | Installation and setup |
| [🔒 Privacy](#-privacy) | Data and API key handling |

## 🧠 How It Works

## 🧠 How It Works

Three specialised agents collaborate through a structured workflow.

| Agent | Responsibility |
| :--- | :--- |
| **🧠 Mastermind** | Analyses event requirements and creates a prioritised task plan. |
| **⚙️ Workhorse** | Generates schedules, budget allocations, and preparation checklists. |
| **🔍 Devil's Advocate** | Reviews the plan, identifies mistakes, and requests corrections. |

### Agent Workflow

```mermaid
flowchart TD
  A([Event Details]) --> B["🧠 Mastermind"]
  B --> C["Task Breakdown"]
  C --> D["⚙️ Workhorse"]
  D --> E["Schedule + Budget + Checklist"]
  E --> F["🔍 Devil's Advocate"]
  F --> G{Issues Found?}
  G -->|Yes| H["Revise Plan"]
  H --> D
  G -->|No| I([✅ Final Event Plan])
```

*Plan → Execute → Review → Improve*

---

## ✨ Features

- 🤖 **Multi-Agent Collaboration:** Three AI agents with distinct responsibilities.
- 📅 **Smart Scheduling:** Generate structured event timelines and activity durations.
- 💰 **Budget Planning:** Category-wise allocations with deterministic validation.
- ✅ **Interactive Checklists:** Track tasks, priorities, deadlines, and progress.
- 🔍 **Risk Analysis:** Identify scheduling conflicts, budget constraints, and missing arrangements.
- ⚡ **Live Progress:** Follow agent activity through Server-Sent Events (SSE).
- 🔄 **Demo Mode:** Event-specific fallback JSON templates when no API key is used.
- 🔑 **NVIDIA AI & BYOK:** Application-managed AI or your own NVIDIA API key.
- 🌗 **Dark & Light Themes:** Responsive themes with persistent preferences.
- 💾 **Local Persistence:** Save plans in browser storage, with export and print support.

---

## 📸 Screenshots

<table align="center">
  <tr>
    <td align="center" width="33%">
      <img src="screenshots/01-hero-dark.png" alt="Dark Mode Hero" width="100%" /><br />
      <sub><b>Dark Mode Hero &amp; Collaboration Ring</b></sub>
    </td>
    <td align="center" width="33%">
      <img src="screenshots/02-hero-light.png" alt="Light Mode Hero" width="100%" /><br />
      <sub><b>Warm Light Mode</b></sub>
    </td>
    <td align="center" width="33%">
      <img src="screenshots/04-planner-form.png" alt="Event Planner Form" width="100%" /><br />
      <sub><b>Event Planner Form</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="screenshots/08-dashboard-overview.png" alt="Dashboard Overview" width="100%" /><br />
      <sub><b>Agent Review &amp; Overview</b></sub>
    </td>
    <td align="center" width="33%">
      <img src="screenshots/09-dashboard-schedule.png" alt="Event Schedule" width="100%" /><br />
      <sub><b>Chronological Schedule</b></sub>
    </td>
    <td align="center" width="33%">
      <img src="screenshots/10-dashboard-budget.png" alt="Budget Breakdown" width="100%" /><br />
      <sub><b>Budget &amp; Donut Chart</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="screenshots/11-dashboard-checklist.png" alt="Interactive Checklist" width="100%" /><br />
      <sub><b>Interactive Checklist</b></sub>
    </td>
    <td align="center" width="33%">
      <img src="screenshots/12-dashboard-review.png" alt="Devil's Advocate Risk Review" width="100%" /><br />
      <sub><b>Devil's Advocate Risk Review</b></sub>
    </td>
    <td align="center" width="33%">
      <img src="screenshots/13-saved-plans-and-cta.png" alt="Saved Plans" width="100%" /><br />
      <sub><b>Saved Plans &amp; CTA</b></sub>
    </td>
  </tr>
</table>

<details>
<summary>📱 View Modals, Legal Pages &amp; Responsive Previews</summary>

<table align="center">
  <tr>
    <td align="center" width="25%">
      <img src="screenshots/05-byok-modal.png" alt="BYOK Modal" width="100%" /><br />
      <sub><b>BYOK Key Modal</b></sub>
    </td>
    <td align="center" width="25%">
      <img src="screenshots/06-settings-modal.png" alt="Settings Modal" width="100%" /><br />
      <sub><b>Settings Modal</b></sub>
    </td>
    <td align="center" width="25%">
      <img src="screenshots/14-privacy-page.png" alt="Privacy Policy" width="100%" /><br />
      <sub><b>Privacy Policy</b></sub>
    </td>
    <td align="center" width="25%">
      <img src="screenshots/17-mobile-hero.png" alt="Mobile Hero" width="140" /><br />
      <sub><b>Mobile View (390px)</b></sub>
    </td>
  </tr>
</table>

</details>

---

## 🛠️ Tech Stack

<p align="center">
  <a href="https://nextjs.org/" title="Next.js"><img src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js" /></a>
  <a href="https://www.typescriptlang.org/" title="TypeScript"><img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" /></a>
  <a href="https://tailwindcss.com/" title="Tailwind CSS"><img src="https://img.shields.io/badge/Tailwind-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" /></a>
  <a href="https://build.nvidia.com/" title="NVIDIA AI"><img src="https://img.shields.io/badge/NVIDIA_AI-76B900?style=for-the-badge&logo=nvidia&logoColor=white" alt="NVIDIA AI" /></a>
  <a href="https://zod.dev/" title="Zod"><img src="https://img.shields.io/badge/Zod-3E67B1?style=for-the-badge&logo=zod&logoColor=white" alt="Zod" /></a>
  <a href="https://vercel.com/" title="Vercel"><img src="https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel" /></a>
</p>

| Technology | Purpose |
| :--- | :--- |
| [Next.js](https://nextjs.org/docs) | Application framework and API routes |
| [TypeScript](https://www.typescriptlang.org/docs/) | Type-safe application logic |
| [Tailwind CSS](https://tailwindcss.com/docs) | Responsive styling |
| [NVIDIA Nemotron](https://build.nvidia.com/nvidia/nemotron-3.5-lightning-30b-a3b) | AI-powered agent execution |
| [Zod](https://zod.dev/) | Input and output validation |
| [REST API](https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview) | Backend communication |
| [Server-Sent Events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events) | Real-time progress updates |
| [localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage) | Local plan persistence |
| [Vercel](https://vercel.com/docs) | Deployment |

---

## ⚡ Getting Started

**Prerequisites:** Node.js, npm, and an optional NVIDIA API key.

Clone the repository:

```bash
git clone https://github.com/SpanzZzy/AgentTrio.git
cd AgentTrio
```

Install dependencies:

```bash
npm install
```

Create your environment file:

```bash
cp .env.example .env.local
```

Configure NVIDIA AI in `.env.local`:

```env
NVIDIA_API_KEY=your_nvidia_api_key
NVIDIA_MODEL=nvidia/nemotron-3.5-lightning-30b-a3b
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

<details>
<summary>📦 Available Commands</summary>

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint checks |
| `npm test` | Run automated tests |

</details>

No API key? Demo Mode allows you to explore event planning using local fallback templates.

---

## 🔒 Privacy

- Application-managed API credentials remain server-side.
- Personal API keys are kept in browser memory and sent directly to NVIDIA.
- Saved plans and checklist progress use local browser storage.
- AI requests are subject to NVIDIA's data-handling policies.

Read the [Privacy Policy](https://agent-trio-gamma.vercel.app/privacy) and [Terms of Use](https://agent-trio-gamma.vercel.app/terms).

---

<p align="center">
  <b>Built with curiosity and AI-assisted development. 💡</b>
  <br />
  Three agents. One smarter way to plan.
  <br /><br />
  <a href="https://agent-trio-gamma.vercel.app/"><strong>Try Agent Trio →</strong></a>
</p>
