"use client";

import { AgentName, AgentStatus } from "@/lib/types";
import { AgentCardState } from "./AgentExecutionPanel";

interface CollaborationRingProps {
  agents?: Record<AgentName, AgentCardState>;
  isRunning?: boolean;
  centerLabel?: {
    title: string;
    budget: string;
    guests: string;
  };
}

function isNodeHighlighted(status: AgentStatus | undefined, isRunning: boolean): boolean {
  if (!isRunning && status === "Waiting") return false;
  return (
    status === "Analysing" ||
    status === "Planning tasks" ||
    status === "Executing" ||
    status === "Reviewing" ||
    status === "Completed" ||
    status === "Approved"
  );
}

export function CollaborationRing({
  agents,
  isRunning = false,
  centerLabel = {
    title: "COLLEGE FEST",
    budget: "₹50,000 BUDGET",
    guests: "200 GUESTS",
  },
}: CollaborationRingProps) {
  const mActive = isNodeHighlighted(agents?.Mastermind.status, isRunning);
  const wActive = isNodeHighlighted(agents?.Workhorse.status, isRunning);
  const dActive = isNodeHighlighted(agents?.DevilsAdvocate.status, isRunning);

  return (
    <div
      className="relative mx-auto flex w-full max-w-[440px] items-center justify-center aspect-square"
      role="img"
      aria-label="Agent Trio Collaboration Ring connecting Mastermind, Workhorse, and Devil's Advocate around an event plan"
    >
      <svg viewBox="0 0 400 400" className="h-full w-full" fill="none" aria-hidden="true">
        <circle
          cx="200"
          cy="200"
          r="152"
          stroke="var(--ring-subtle)"
          strokeWidth="1"
          strokeDasharray="4 6"
        />

        <path
          d="M 225 58 A 145 145 0 0 1 326 262"
          stroke={mActive || wActive ? "var(--accent)" : "var(--ring-stroke)"}
          strokeWidth="1.5"
          className="transition-colors duration-300"
        />
        <path
          d="M 294 316 A 145 145 0 0 1 106 316"
          stroke={wActive || dActive ? "var(--accent)" : "var(--ring-stroke)"}
          strokeWidth="1.5"
          className="transition-colors duration-300"
        />
        <path
          d="M 74 262 A 145 145 0 0 1 175 58"
          stroke={dActive ? "var(--accent)" : "var(--ring-stroke)"}
          strokeWidth="1.5"
          strokeDasharray="3 4"
          className="transition-colors duration-300"
        />
      </svg>

      {/* Center Event Plan Card */}
      <div className="absolute left-1/2 top-1/2 w-[188px] -translate-x-1/2 -translate-y-1/2 rounded-[20px] border border-[var(--line-strong)] bg-[var(--surface)] px-4 py-4 text-center">
        <p className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
          {centerLabel.title}
        </p>
        <p className="mt-1.5 font-mono text-sm font-medium text-[var(--ink)]">
          {centerLabel.budget}
        </p>
        <p className="mt-1 font-mono text-xs text-[var(--muted)]">{centerLabel.guests}</p>
      </div>

      {/* Node 1: Mastermind (Top) */}
      <div
        className={`absolute left-1/2 top-2 -translate-x-1/2 rounded-full border px-4 py-2 text-center transition-colors duration-300 ${
          mActive
            ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
            : "border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)]"
        }`}
      >
        <span className="block text-sm font-medium">Mastermind</span>
        <span
          className={`block font-mono text-xs ${
            mActive ? "text-[var(--on-accent)]/85" : "text-[var(--muted)]"
          }`}
        >
          01 · Plan
        </span>
      </div>

      {/* Node 2: Workhorse (Bottom Right) */}
      <div
        className={`absolute bottom-5 right-1 sm:right-3 rounded-full border px-4 py-2 text-center transition-colors duration-300 ${
          wActive
            ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
            : "border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)]"
        }`}
      >
        <span className="block text-sm font-medium">Workhorse</span>
        <span
          className={`block font-mono text-xs ${
            wActive ? "text-[var(--on-accent)]/85" : "text-[var(--muted)]"
          }`}
        >
          02 · Execute
        </span>
      </div>

      {/* Node 3: Devil's Advocate (Bottom Left) */}
      <div
        className={`absolute bottom-5 left-1 sm:left-3 rounded-full border px-4 py-2 text-center transition-colors duration-300 ${
          dActive
            ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
            : "border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)]"
        }`}
      >
        <span className="block text-sm font-medium">Devil&rsquo;s Advocate</span>
        <span
          className={`block font-mono text-xs ${
            dActive ? "text-[var(--on-accent)]/85" : "text-[var(--muted)]"
          }`}
        >
          03 · Review
        </span>
      </div>
    </div>
  );
}
