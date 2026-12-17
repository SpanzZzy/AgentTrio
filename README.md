<div align="center">

# Agent Trio

### Three minds. One plan. Nothing overlooked.

An AI-powered event planner that turns an event brief into a schedule, budget, preparation checklist, and risk review through a collaborative three-agent workflow.

<p>
  <a href="https://agent-trio-gamma.vercel.app/"><strong>Live Demo</strong></a> ·
  <a href="https://github.com/SpanzZzy/AgentTrio"><strong>GitHub Repository</strong></a> ·
  <a href="https://agent-trio-gamma.vercel.app/privacy"><strong>Privacy Policy</strong></a> ·
  <a href="https://agent-trio-gamma.vercel.app/terms"><strong>Terms of Use</strong></a>
</p>

<p>
  <a href="https://nextjs.org/"><img src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js" /></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" /></a>
  <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" /></a>
  <a href="https://build.nvidia.com/"><img src="https://img.shields.io/badge/NVIDIA_AI-76B900?style=for-the-badge&logo=nvidia&logoColor=white" alt="NVIDIA AI" /></a>
  <a href="https://vercel.com/"><img src="https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel" /></a>
  <a href="https://zod.dev/"><img src="https://img.shields.io/badge/Zod-3E67B1?style=for-the-badge&logo=zod&logoColor=white" alt="Zod" /></a>
</p>

</div>

---

## Project Navigation

| Section | Explore |
| :--- | :--- |
| [How It Works](#how-it-works) | Three-agent architecture and workflow |
| [Features](#features) | Application capabilities |
| [Screenshots](#screenshots) | Dark mode, light mode, dashboard, and mobile previews |
| [Tech Stack](#tech-stack) | Technologies and tools |
| [Getting Started](#getting-started) | Installation and setup |
| [Privacy](#privacy) | Data and API key handling |

## How It Works

Three specialised agents collaborate through a structured planning and review workflow. Each agent has a distinct responsibility:

| Agent | Responsibility |
| :--- | :--- |
| **Mastermind** | Analyses event requirements and creates a prioritised task plan. |
| **Workhorse** | Generates schedules, budget allocations, and preparation checklists. |
| **Devil's Advocate** | Reviews the plan, identifies mistakes and risks, and requests corrections. |

### Agent Workflow

```mermaid
flowchart TD
  A([Event Details]) --> B[Mastermind]
  B --> C[Task Breakdown]
  C --> D[Workhorse]
  D --> E[Schedule, Budget, and Checklist]
  E --> F[Devil's Advocate]
  F --> G{Issues Found?}
  G -->|Yes| H[Revise Plan]
  H --> D
  G -->|No| I([Final Event Plan])
```

*Plan → Execute → Review → Improve*

The agents repeat the review and revision cycle until no issues remain.

## Features

- **Multi-Agent Collaboration:** Three AI agents with distinct responsibilities.
- **Smart Scheduling:** Generate structured event timelines and activity durations.
- **Budget Planning:** Create category-wise allocations with deterministic validation.
- **Interactive Checklists:** Track tasks, priorities, deadlines, and progress.
- **Risk Analysis:** Identify scheduling conflicts, budget constraints, and missing arrangements.
- **Live Progress:** Follow agent activity through Server-Sent Events (SSE).
- **Demo Mode:** Explore event-specific fallback JSON templates without an API key.
- **NVIDIA AI and BYOK:** Use application-managed AI or provide your own NVIDIA API key.
- **Dark and Light Themes:** Switch between responsive themes with persistent preferences.
- **Local Persistence:** Save plans in browser storage, with export and print support.

## Screenshots

<p align="center">
  <img src="screenshots/01-hero-dark.png" alt="Agent Trio hero and agent collaboration ring in dark mode" width="100%" />
  <br />
  <sub><strong>Hero and Agent Collaboration Ring — Dark Mode</strong></sub>
</p>

<table align="center">
  <tr>
    <td align="center" width="60%">
      <img src="screenshots/08-dashboard-overview.png" alt="Agent review and event plan dashboard overview" width="100%" />
      <br />
      <sub><strong>Agent Review and Event Plan Overview</strong></sub>
    </td>
    <td align="center" width="40%">
      <img src="screenshots/02-hero-light.png" alt="Agent Trio warm light mode" width="100%" />
      <br />
      <sub><strong>Warm Light Mode</strong></sub>
    </td>
  </tr>
</table>

<table align="center">
  <tr>
    <td align="center" width="33%">
      <img src="screenshots/10-dashboard-budget.png" alt="Budget breakdown and donut chart" width="100%" />
      <br />
      <sub><strong>Budget Breakdown</strong></sub>
    </td>
    <td align="center" width="33%">
      <img src="screenshots/09-dashboard-schedule.png" alt="Chronological event schedule" width="100%" />
      <br />
      <sub><strong>Event Schedule</strong></sub>
    </td>
    <td align="center" width="34%">
      <img src="screenshots/11-dashboard-checklist.png" alt="Interactive event task checklist" width="100%" />
      <br />
      <sub><strong>Interactive Checklist</strong></sub>
    </td>
  </tr>
</table>

<table align="center">
  <tr>
    <td align="center" width="42%">
      <img src="screenshots/13-saved-plans-and-cta.png" alt="Saved plans and call to action" width="100%" />
      <br />
      <sub><strong>Saved Plans</strong></sub>
    </td>
    <td align="center" width="58%">
      <img src="screenshots/12-dashboard-review.png" alt="Devil's Advocate risk review" width="100%" />
      <br />
      <sub><strong>Risk Review</strong></sub>
    </td>
  </tr>
</table>

<details>
  <summary><strong>View modals, legal pages, and responsive previews</strong></summary>
  <br />
  <table align="center">
    <tr>
      <td align="center" width="25%">
        <img src="screenshots/05-byok-modal.png" alt="Bring your own key modal" width="100%" />
        <br />
        <sub><strong>BYOK Key Modal</strong></sub>
      </td>
      <td align="center" width="25%">
        <img src="screenshots/06-settings-modal.png" alt="Application settings modal" width="100%" />
        <br />
        <sub><strong>Settings Modal</strong></sub>
      </td>
      <td align="center" width="25%">
        <img src="screenshots/14-privacy-page.png" alt="Privacy policy page" width="100%" />
        <br />
        <sub><strong>Privacy Policy</strong></sub>
      </td>
      <td align="center" width="25%">
        <img src="screenshots/17-mobile-hero.png" alt="Agent Trio mobile hero at 390 pixels wide" width="140" />
        <br />
        <sub><strong>Mobile View (390px)</strong></sub>
      </td>
    </tr>
  </table>
</details>

## Tech Stack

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

## Getting Started

### Prerequisites

- Node.js
- npm
- An NVIDIA API key (optional; demo mode works without one)

### Installation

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

To use application-managed NVIDIA AI, configure your API key in `.env.local`:

```env
NVIDIA_API_KEY=your_nvidia_api_key
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

<details>
  <summary><strong>View available commands</strong></summary>

  | Command | Description |
  | :--- | :--- |
  | `npm run dev` | Start the development server |
  | `npm run build` | Create a production build |
  | `npm run start` | Start the production server |
  | `npm run lint` | Run ESLint checks |
  | `npm test` | Run automated tests |
</details>

No API key? Demo Mode lets you explore event planning using local fallback templates instead of the NVIDIA API.

## Privacy

- Application-managed API credentials remain server-side.
- Personal API keys are kept in browser memory and sent directly to NVIDIA.
- Saved plans and checklist progress are stored in browser local storage.
- AI requests are subject to NVIDIA's data-handling policies.

Read the [Privacy Policy](https://agent-trio-gamma.vercel.app/privacy) and [Terms of Use](https://agent-trio-gamma.vercel.app/terms).

---

<div align="center">

**Built with curiosity and AI-assisted development.**

Three agents. One smarter way to plan.

<a href="https://agent-trio-gamma.vercel.app/"><strong>Try Agent Trio →</strong></a>

</div>
