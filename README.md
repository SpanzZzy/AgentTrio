# Agent Trio

Agent Trio is an AI-powered event planning application. It turns an event brief into a schedule, budget, preparation checklist, and risk review using a three-agent workflow.

[Live demo](https://agent-trio-gamma.vercel.app/) · [Privacy policy](https://agent-trio-gamma.vercel.app/privacy) · [Terms of use](https://agent-trio-gamma.vercel.app/terms)

## How it works

Three agents handle different parts of the planning process:

| Agent | Responsibility |
| --- | --- |
| Mastermind | Interprets the event requirements and creates a prioritized task plan. |
| Workhorse | Builds the schedule, budget allocations, and preparation checklist. |
| Devil's Advocate | Reviews the result for conflicts, missing arrangements, and budget risks. |

```mermaid
flowchart TD
  A[Event details] --> B[Mastermind]
  B --> C[Task breakdown]
  C --> D[Workhorse]
  D --> E[Schedule, budget, and checklist]
  E --> F[Devil's Advocate]
  F --> G{Issues found?}
  G -->|Yes| H[Revise plan]
  H --> D
  G -->|No| I[Final event plan]
```

The agents repeat the review and revision cycle until no issues remain.

## Features

- Multi-agent event planning
- Chronological schedules with activity durations
- Category-based budget breakdowns
- Editable priorities and task checklists
- Scheduling, budget, and missing-arrangement risk checks
- Live agent progress through Server-Sent Events
- Demo mode with local fallback plans
- NVIDIA AI integration and browser-managed API keys
- Dark and light themes
- Browser storage for saved plans
- Export and print support

## Screenshots

<p align="center">
  <img src="screenshots/01-hero-dark.png" alt="Agent Trio dark mode" width="100%" />
</p>

<table>
  <tr>
    <td><img src="screenshots/08-dashboard-overview.png" alt="Event plan overview" width="100%" /></td>
    <td><img src="screenshots/02-hero-light.png" alt="Agent Trio light mode" width="100%" /></td>
  </tr>
  <tr>
    <td><img src="screenshots/10-dashboard-budget.png" alt="Budget breakdown" width="100%" /></td>
    <td><img src="screenshots/09-dashboard-schedule.png" alt="Event schedule" width="100%" /></td>
  </tr>
  <tr>
    <td><img src="screenshots/11-dashboard-checklist.png" alt="Task checklist" width="100%" /></td>
    <td><img src="screenshots/12-dashboard-review.png" alt="Risk review" width="100%" /></td>
  </tr>
</table>

## Tech stack

- Next.js
- TypeScript
- Tailwind CSS
- NVIDIA Nemotron
- Zod
- Server-Sent Events
- localStorage
- Vercel

## Getting started

### Prerequisites

- Node.js
- npm
- An NVIDIA API key, optional for demo mode

### Installation

```bash
git clone https://github.com/SpanzZzy/AgentTrio.git
cd AgentTrio
npm install
cp .env.example .env.local
```

Add your configuration to `.env.local`:

```env
NVIDIA_API_KEY=your_nvidia_api_key
NVIDIA_MODEL=nvidia/nemotron-3.5-lightning-30b-a3b
```

Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000`.

### Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm test` | Run the automated tests |

Without an API key, demo mode uses local fallback templates instead of the NVIDIA API.

## Privacy

- Application-managed credentials remain server-side.
- User-provided API keys are kept in browser memory and sent directly to NVIDIA.
- Saved plans and checklist progress are stored in browser local storage.
- AI requests are subject to NVIDIA's data-handling policies.
