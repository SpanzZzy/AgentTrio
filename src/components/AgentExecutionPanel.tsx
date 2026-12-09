"use client";

import { ArrowRight, CheckCircle2, Clock, Loader2 } from "lucide-react";
import { AgentName, AgentStatus, PlanMode } from "@/lib/types";

export interface AgentCardState {
  status: AgentStatus;
  message: string;
  round?: number;
}

interface AgentExecutionPanelProps {
  agents: Record<AgentName, AgentCardState>;
  isRunning: boolean;
  isComplete: boolean;
  elapsedMs: number;
  mode?: PlanMode;
  issuesIdentified?: number;
  issuesResolved?: number;
  revisionRounds?: number;
}

const AGENT_META: Array<{
  key: AgentName;
  name: string;
  role: string;
}> = [
  {
    key: "Mastermind",
    name: "Mastermind",
    role: "Strategic planner & task coordinator",
  },
  {
    key: "Workhorse",
    name: "Workhorse",
    role: "Execution & plan generation",
  },
  {
    key: "DevilsAdvocate",
    name: "Devil's Advocate",
    role: "QA, validation & risk detection",
  },
];

function isWorkingStatus(status: AgentStatus): boolean {
  return (
    status === "Analysing" ||
    status === "Planning tasks" ||
    status === "Executing" ||
    status === "Reviewing"
  );
}

function getStatusDotClass(status: AgentStatus): string {
  switch (status) {
    case "Approved":
    case "Completed":
    case "Analysing":
    case "Planning tasks":
    case "Executing":
    case "Reviewing":
    case "Needs revision":
      return "bg-[var(--accent)]";
    default:
      return "bg-[var(--muted)]/50";
  }
}

export function AgentExecutionPanel({
  agents,
  isRunning,
  isComplete,
  elapsedMs,
  mode,
  issuesIdentified = 0,
  issuesResolved = 0,
  revisionRounds = 1,
}: AgentExecutionPanelProps) {
  const showRevisionNotice =
    agents.DevilsAdvocate.status === "Needs revision" || revisionRounds > 1;
  const elapsedSeconds = (elapsedMs / 1000).toFixed(1);

  const modeBadge =
    mode === "byok"
      ? "USING YOUR NVIDIA KEY"
      : mode === "ai"
      ? "Application-Managed NVIDIA AI"
      : "Demo Mode (Simulated)";

  return (
    <section aria-label="Agent activity" aria-live="polite" className="no-print space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono-label text-sm uppercase text-[var(--muted)]">004 / The process</p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Mastermind &rarr; Workhorse &rarr; Devil&rsquo;s Advocate
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3.5 py-1 font-mono text-xs text-[var(--ink)]">
            <Clock className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>{elapsedSeconds}s</span>
          </span>

          {showRevisionNotice && (
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/50 bg-[var(--surface)] px-4 py-1 font-mono text-xs text-[var(--accent)]">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[var(--accent)]" />
              {isComplete
                ? `Revised across ${revisionRounds} rounds`
                : "Revision requested — Workhorse updating"}
            </span>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {AGENT_META.map((meta, idx) => {
          const state = agents[meta.key];
          const active = isWorkingStatus(state.status);
          const done = state.status === "Completed" || state.status === "Approved";

          return (
            <div key={meta.key} className="relative flex items-stretch">
              <div
                className={`flex w-full flex-col justify-between rounded-[20px] border p-6 transition-colors duration-200 ${
                  active
                    ? "border-[var(--accent)] bg-[var(--surface)]"
                    : done
                    ? "border-[var(--accent)]/50 bg-[var(--surface)]"
                    : "border-[var(--line)] bg-[var(--surface)]/75"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-[var(--ink)]">
                        {meta.name}
                      </h3>
                      <p className="mt-1 text-sm text-[var(--muted)]">{meta.role}</p>
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--ground)] px-3 py-1 font-mono text-xs text-[var(--ink)]">
                      {active ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent)]" />
                      ) : (
                        <span
                          aria-hidden="true"
                          className={`h-2 w-2 rounded-full ${getStatusDotClass(state.status)}`}
                        />
                      )}
                      <span>{state.status}</span>
                    </span>
                  </div>

                  <p className="mt-5 text-sm leading-relaxed text-[var(--ink)]/90">
                    {state.message}
                  </p>
                </div>

                {state.round && state.round > 1 && (
                  <p className="mt-4 font-mono text-xs text-[var(--accent)]">
                    Revision round {state.round}
                  </p>
                )}
              </div>

              {idx < AGENT_META.length - 1 && (
                <div
                  aria-hidden="true"
                  className="hidden md:flex items-center justify-center pl-2 text-[var(--muted)]/50"
                >
                  <ArrowRight className="h-4 w-4" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {isComplete && !isRunning && (
        <div className="flex flex-col gap-3 rounded-[20px] border border-[var(--accent)]/50 bg-[var(--surface)] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
            <div>
              <p className="text-sm font-medium text-[var(--ink)]">
                Your event plan is ready ({elapsedSeconds}s).
              </p>
              <p className="mt-0.5 text-sm text-[var(--muted)]">
                {issuesIdentified > 0
                  ? `Devil's Advocate identified ${issuesIdentified} issue(s) and verified ${issuesResolved} resolved across ${revisionRounds} round(s).`
                  : `Validated across ${revisionRounds} round(s) with no schedule or budget conflicts.`}
              </p>
            </div>
          </div>

          <span className="self-start sm:self-center rounded-full border border-[var(--line)] bg-[var(--ground)] px-3.5 py-1 font-mono text-xs text-[var(--accent)]">
            {modeBadge}
          </span>
        </div>
      )}
    </section>
  );
}
